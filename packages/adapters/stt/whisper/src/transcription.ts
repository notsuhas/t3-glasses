import type { WhisperContext } from "whisper.rn/index";

import type { TTranscript } from "@repo/core/slots";

import { utteranceBatches } from "./batches.ts";
import { loadModel } from "./model.ts";
import { unpackWhisperPcm } from "./pcm.ts";

export async function* transcribeBatches(
  language: string,
  signal: AbortSignal,
): AsyncGenerator<TTranscript> {
  const locale = language.split(/[-_]/)[0] || "auto";

  let model: WhisperContext | undefined;

  try {
    for await (const pcm of utteranceBatches(signal)) {
      model ??= await loadModel(signal);

      if (!model || signal.aborted) return;

      const text = await transcribeBatch(model, pcm, locale, signal);

      if (text) yield { kind: "final", text };
    }
  } finally {
    await model?.release();
  }
}

async function transcribeBatch(
  model: WhisperContext,
  pcm: string,
  language: string,
  signal: AbortSignal,
): Promise<string | undefined> {
  const job = model.transcribeData(unpackWhisperPcm(pcm), { language });
  const stop = () => void job.stop().catch(() => undefined);

  signal.addEventListener("abort", stop, { once: true });

  try {
    const result = await job.promise;

    if (result.isAborted || signal.aborted) return undefined;

    return result.result.trim();
  } finally {
    signal.removeEventListener("abort", stop);
  }
}
