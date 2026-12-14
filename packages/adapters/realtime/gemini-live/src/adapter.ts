import { fromByteArray } from "base64-js";

import { AppError } from "@repo/core/errors";
import type { IPcmFrame, IRealtimeAdapter, IRealtimeTools } from "@repo/core/slots";
import type { IT3Timers } from "@repo/t3-client";

import { encodePcm } from "../../pcm.ts";
import { type ISession, realtimeAdapter, type TOpenSocket } from "../../session.ts";
import { createReceiver, setup } from "./protocol.ts";

const ENDPOINT =
  "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent";

const INPUT_RATE = 16_000;
const PCM_MIME = `audio/pcm;rate=${INPUT_RATE}`;

const OPTION = {
  id: "gemini-live",
  label: "Gemini Live",
  latency: "fast",
  data: "cloud",
  cost: "key",
  offline: false,
} satisfies ReturnType<IRealtimeAdapter["describe"]>;

interface IGeminiLiveOptions {
  getApiKey(): string | Promise<string>;
  openSocket: TOpenSocket;
  timers: IT3Timers;
  model?: string;
  voice?: string;
  instructions?: string;
  onBargeIn?: () => void;
}

export function createGeminiLiveRealtimeAdapter(options: IGeminiLiveOptions): IRealtimeAdapter {
  return realtimeAdapter(
    OPTION,
    options,
    AppError,
    (key, audio: AsyncIterable<IPcmFrame>, tools: IRealtimeTools) => ({
      open: (handlers) =>
        options.openSocket(`${ENDPOINT}?key=${encodeURIComponent(key)}`, handlers),
      setup: setup(options),
      receive: createReceiver(tools, options.onBargeIn),
      pump: (session) => pump(session, audio),
    }),
  );
}

async function pump(session: ISession<IPcmFrame>, audio: AsyncIterable<IPcmFrame>): Promise<void> {
  for await (const frame of audio) {
    if (session.signal.aborted) return;

    const data = fromByteArray(encodePcm(frame, INPUT_RATE));

    if (data) session.send({ realtimeInput: { audio: { mimeType: PCM_MIME, data } } });
  }

  if (!session.signal.aborted) session.send({ realtimeInput: { audioStreamEnd: true } });
}
