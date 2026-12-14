import { AppError } from "@repo/core/errors";
import type { TPlaybackEnd } from "@repo/native-audio";

export interface ISynthesisRequest {
  utteranceId: string;
  chunks: number[][];
  voiceUri: string;
  speed: number;
}

export interface ISpeakPorts {
  synthesize(request: ISynthesisRequest): Promise<void>;
  cancel(utteranceId: string): void;
  stopPlayback(): Promise<void>;
  onPlaybackEnd(listener: (event: { utteranceId: string; reason: TPlaybackEnd }) => void): {
    remove(): void;
  };
}

type TOutcome = TPlaybackEnd | "aborted";

const SYNTHESIZED = "synthesized";

// Resolves once playback finishes, is stopped or barged in, or the signal aborts.
export async function speakChunks(
  ports: ISpeakPorts,
  request: ISynthesisRequest,
  signal: AbortSignal,
): Promise<void> {
  if (signal.aborted) return;

  const { promise: ended, resolve } = Promise.withResolvers<TOutcome>();
  const abort = () => resolve("aborted");

  const subscription = ports.onPlaybackEnd((event) => {
    if (event.utteranceId === request.utteranceId) resolve(event.reason);
  });

  signal.addEventListener("abort", abort, { once: true });

  const synthesis = ports.synthesize(request);

  try {
    const first = await Promise.race([synthesis.then(() => SYNTHESIZED), ended]);
    const outcome = first === SYNTHESIZED ? await ended : first;

    if (outcome !== "finished")
      await stop(ports, request.utteranceId, synthesis, outcome === "aborted");
  } catch (cause) {
    await stop(ports, request.utteranceId, synthesis, true);

    throw new AppError("audio_unavailable", "Kokoro could not speak.", { cause });
  } finally {
    signal.removeEventListener("abort", abort);
    subscription.remove();
  }
}

async function stop(
  ports: ISpeakPorts,
  utteranceId: string,
  synthesis: Promise<void>,
  playing: boolean,
): Promise<void> {
  ports.cancel(utteranceId);

  if (playing) await ports.stopPlayback();

  await synthesis.catch(() => undefined);
}
