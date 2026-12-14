import { toByteArray } from "base64-js";
import { z } from "zod";

import { AppError } from "@repo/core/errors";
import type { IPcmFrame, IRealtimeTools } from "@repo/core/slots";

import { decodePcm } from "../../pcm.ts";
import type { ISession } from "../../session.ts";
import { declarations, functionCall, respondToTools } from "./tools.ts";

export const DEFAULT_MODEL = "gpt-realtime-1.5";
export const OUTPUT_RATE = 24_000;

const MILLISECONDS_PER_SECOND = 1_000;
const SILENCE_DURATION_MS = 500;

const event = z.object({ type: z.string() });

const audioDelta = z.object({
  delta: z.string(),
  item_id: z.string(),
  response_id: z.string(),
  content_index: z.number(),
});

const done = z.object({
  response: z.object({ id: z.string(), status: z.string(), output: z.array(z.unknown()) }),
});

const TYPES = {
  updated: "session.updated",
  outputAudio: "response.output_audio.delta",
  speechStarted: "input_audio_buffer.speech_started",
  responseDone: "response.done",
  error: "error",
};

interface ISetupOptions {
  voice?: string;
  instructions?: string;
}

interface IAudioItem {
  id: string;
  responseId: string;
  contentIndex: number;
  receivedSamples: number;
}

export type TOnBargeIn = (item?: {
  itemId: string;
  contentIndex: number;
}) => number | undefined | void;

export function setup({ voice, instructions }: ISetupOptions) {
  const format = { type: "audio/pcm", rate: OUTPUT_RATE };

  return {
    type: "session.update",
    session: {
      type: "realtime",
      output_modalities: ["audio"],
      ...(instructions && { instructions }),
      audio: {
        input: {
          format,
          turn_detection: {
            type: "server_vad",
            create_response: true,
            interrupt_response: true,
            silence_duration_ms: SILENCE_DURATION_MS,
          },
        },
        output: { format, ...(voice && { voice }) },
      },
      tools: declarations,
    },
  };
}

export function createReceiver(tools: IRealtimeTools, onBargeIn: TOnBargeIn | undefined) {
  let current: IAudioItem | undefined;
  let interrupted: string | undefined;
  let pending: AbortController | undefined;

  function receiveAudio(value: unknown, session: ISession<IPcmFrame>): void {
    const delta = audioDelta.parse(value);

    if (delta.response_id === interrupted) return;

    const frame = decodePcm(toByteArray(delta.delta), OUTPUT_RATE);
    const receivedSamples = current?.id === delta.item_id ? current.receivedSamples : 0;

    current = {
      id: delta.item_id,
      responseId: delta.response_id,
      contentIndex: delta.content_index,
      receivedSamples: receivedSamples + frame.samples.length,
    };

    session.output(frame);
  }

  return (value: unknown, session: ISession<IPcmFrame>): void => {
    switch (event.parse(value).type) {
      case TYPES.updated:
        session.ready();

        break;
      case TYPES.outputAudio:
        receiveAudio(value, session);

        break;
      case TYPES.speechStarted: {
        pending?.abort();
        session.clearAudio();

        interrupted = current?.responseId;

        bargeIn(session, current, onBargeIn);

        current = undefined;

        break;
      }
      case TYPES.responseDone: {
        const calls = completedCalls(done.parse(value).response, interrupted);

        if (!calls.length) return;

        pending?.abort();
        pending = new AbortController();

        const signal = AbortSignal.any([session.signal, pending.signal]);

        void respondToTools(session, calls, tools, signal).catch(() => {});

        break;
      }
      case TYPES.error:
        throw new AppError("t3_rejected", "OpenAI rejected the realtime session");
    }
  };
}

function completedCalls(
  response: z.infer<typeof done>["response"],
  interrupted: string | undefined,
) {
  if (response.status === "failed") {
    throw new AppError("audio_unavailable", "OpenAI could not generate a realtime response");
  }

  if (response.status !== "completed" || response.id === interrupted) return [];

  return response.output.flatMap((item) => {
    const result = functionCall.safeParse(item);

    return result.success ? [result.data] : [];
  });
}

function bargeIn(
  session: ISession<IPcmFrame>,
  item: IAudioItem | undefined,
  onBargeIn: TOnBargeIn | undefined,
): void {
  const playedMs = onBargeIn?.(item && { itemId: item.id, contentIndex: item.contentIndex });

  if (!item || typeof playedMs !== "number" || !Number.isFinite(playedMs)) return;

  const receivedMs = (item.receivedSamples / OUTPUT_RATE) * MILLISECONDS_PER_SECOND;

  session.send({
    type: "conversation.item.truncate",
    item_id: item.id,
    content_index: item.contentIndex,
    audio_end_ms: Math.floor(Math.min(receivedMs, Math.max(0, playedMs))),
  });
}
