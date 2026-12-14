import type { TTranscript } from "@repo/core/slots";

const TRANSCRIPTION = "onTranscription";
const SPEECH_STATE = "onSpeechState";
const CAPABILITY_ERROR = "onCapabilityError";

let active = false;

export async function* transcribeGlasses(signal: AbortSignal): AsyncGenerator<TTranscript> {
  const { glasses } = await import("@repo/native-glasses");

  const { promise, resolve } =
    Promise.withResolvers<ReadableStreamDefaultController<TTranscript>>();

  const readable = new ReadableStream<TTranscript>({ start: resolve });
  const controller = await promise;

  if (signal.aborted) return;

  if (active) throw new Error("Glasses speech is already active.");

  active = true;

  let started = false;
  let ended = false;

  const abort = () => {
    if (ended) return;

    ended = true;
    controller.close();
  };

  function fail() {
    if (ended) return;

    ended = true;
    controller.error(new Error("Glasses speech stopped."));
  }

  let start = Promise.resolve();

  const subscriptions = [
    glasses.addListener(TRANSCRIPTION, ({ text, isFinal }) => {
      if (!ended) controller.enqueue({ kind: isFinal ? "final" : "partial", text });
    }),
    glasses.addListener(SPEECH_STATE, ({ state }) => {
      if (ended) return;

      if (state === "started") started = true;

      // DAT can publish an initial stopped state before the first start.
      if (state === "stopped" && started) {
        started = false;
        start = start.then(() => (ended ? undefined : glasses.startSpeech()));
        void start.catch(fail);
      }
    }),
    glasses.addListener(CAPABILITY_ERROR, ({ capability }) => {
      if (capability === "speech") fail();
    }),
  ];

  signal.addEventListener("abort", abort, { once: true });

  const reader = readable.getReader();

  try {
    start = glasses.startSpeech();
    await start;

    while (!signal.aborted) {
      const next = await reader.read();

      if (next.done || signal.aborted) break;

      yield next.value;
    }
  } finally {
    abort();
    signal.removeEventListener("abort", abort);

    for (const subscription of subscriptions) subscription.remove();

    reader.releaseLock();

    try {
      await start.catch(() => undefined);
      await glasses.stopSpeech();
    } finally {
      active = false;
    }
  }
}
