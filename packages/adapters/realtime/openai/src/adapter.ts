import { fromByteArray } from "base64-js";

import { AppError } from "@repo/core/errors";
import type { IPcmFrame, IRealtimeAdapter, IRealtimeTools } from "@repo/core/slots";
import type { IT3Timers } from "@repo/t3-client";

import { encodePcm } from "../../pcm.ts";
import { type ISession, realtimeAdapter, type TOpenSocket } from "../../session.ts";
import { createReceiver, DEFAULT_MODEL, OUTPUT_RATE, setup, type TOnBargeIn } from "./protocol.ts";

const ENDPOINT = "wss://api.openai.com/v1/realtime";
const TRAILING_SILENCE_SECONDS = 0.6;

const OPTION = {
  id: "openai-realtime",
  label: "OpenAI Realtime",
  latency: "fast",
  data: "cloud",
  cost: "key",
  offline: false,
} satisfies ReturnType<IRealtimeAdapter["describe"]>;

interface IOpenAiOptions {
  getApiKey(): string | Promise<string>;
  openSocket: TOpenSocket;
  timers: IT3Timers;
  model?: string;
  voice?: string;
  instructions?: string;
  onBargeIn?: TOnBargeIn;
}

export function createOpenAiRealtimeAdapter(options: IOpenAiOptions): IRealtimeAdapter {
  const url = `${ENDPOINT}?model=${encodeURIComponent(options.model ?? DEFAULT_MODEL)}`;

  return realtimeAdapter(
    OPTION,
    options,
    AppError,
    (key, audio: AsyncIterable<IPcmFrame>, tools: IRealtimeTools) => ({
      open: (handlers) => options.openSocket(url, handlers, { authorization: `Bearer ${key}` }),
      setup: setup(options),
      receive: createReceiver(tools, options.onBargeIn),
      pump: (session) => pump(session, audio),
    }),
  );
}

async function pump(session: ISession<IPcmFrame>, frames: AsyncIterable<IPcmFrame>): Promise<void> {
  let sentAudio = false;

  for await (const frame of frames) {
    if (session.signal.aborted) return;

    if (appendAudio(session, frame)) sentAudio = true;
  }

  if (sentAudio && !session.signal.aborted) {
    appendAudio(session, {
      samples: new Int16Array(OUTPUT_RATE * TRAILING_SILENCE_SECONDS),
      sampleRateHz: OUTPUT_RATE,
      channels: 1,
    });
  }
}

function appendAudio(session: ISession<IPcmFrame>, frame: IPcmFrame): boolean {
  const audio = fromByteArray(encodePcm(frame, OUTPUT_RATE));

  if (!audio) return false;

  session.send({ type: "input_audio_buffer.append", audio });

  return true;
}
