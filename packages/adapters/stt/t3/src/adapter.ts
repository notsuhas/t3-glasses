import { AppError } from "@repo/core/errors";
import type { IPcmFrame, ISttAdapter, TTranscript } from "@repo/core/slots";
import type { IHttpRequest, IHttpResponse, ISocketHandlers, IT3Timers } from "@repo/t3-client";

import {
  getStatus,
  MAX_TRANSCRIBE_BODY_BYTES,
  mintMediaTicket,
  postAudio,
  speechOptions,
} from "./http.ts";
import { encodePcm } from "./pcm.ts";
import { streamTranscript } from "./stream.ts";

const OPTION = {
  id: "t3",
  label: "T3",
  latency: "fast",
  data: "home",
  cost: "free",
  offline: false,
} satisfies ReturnType<ISttAdapter["describe"]>;

export interface ISpeechSocket {
  send(data: string | Uint8Array): void;
  close(): void;
}

export interface IT3SttOptions {
  baseUrl: string;
  token: string;
  fetch(url: string, init: IHttpRequest & { signal: AbortSignal }): Promise<IHttpResponse>;
  openSocket(url: string, handlers: ISocketHandlers): ISpeechSocket;
  timers: IT3Timers;
}

export function createT3SttAdapter(options: IT3SttOptions): ISttAdapter {
  return {
    describe: () => OPTION,
    transcribe: (frames, language, signal) => transcribe(options, frames, language, signal),
  };
}

async function* transcribe(
  options: IT3SttOptions,
  frames: AsyncIterable<IPcmFrame>,
  language: string,
  signal: AbortSignal,
): AsyncIterable<TTranscript> {
  const status = await getStatus(options, signal);
  const speech = speechOptions(language);

  if (!status.supported || status.state === "missing-model") {
    throw new AppError("audio_unavailable", "T3 speech recognition is unavailable");
  }

  if (status.supportsStreaming || status.supportsBufferedStreaming) {
    const url = await mintMediaTicket(options, signal);

    yield* streamTranscript({
      options,
      frames,
      speech,
      url,
      signal,
      pcm16: status.supportsStreamPcm16 === true,
    });

    return;
  }

  const blocks: Uint8Array[] = [];

  let bytes = 0;

  for await (const frame of frames) {
    signal.throwIfAborted();

    const block = encodePcm(frame, false);

    bytes += block.byteLength;

    if (bytes > MAX_TRANSCRIBE_BODY_BYTES) {
      throw new AppError("audio_unavailable", "Recording exceeds the T3 transcription limit");
    }

    if (block.length) blocks.push(block);
  }

  signal.throwIfAborted();

  const text = bytes ? await postAudio(options, speech, blocks, bytes, signal) : "";

  yield { kind: "final", text };
}
