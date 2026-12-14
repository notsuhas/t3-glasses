import type { WhisperContext } from "whisper.rn/index";

const MODEL_NAME = "ggml-base.bin";
const MODEL_SIZE = 147_951_465;

const MODEL_URL =
  "https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-base.bin";

let download: Promise<string> | undefined;

async function installModel(): Promise<string> {
  const { Directory, File, Paths } = await import("expo-file-system");
  const directory = new Directory(Paths.document, "whisper");
  const model = new File(directory, MODEL_NAME);

  if (model.exists && model.size === MODEL_SIZE) return model.uri;

  directory.create({ idempotent: true, intermediates: true });

  const staging = new File(directory, `${MODEL_NAME}.download`);

  try {
    await File.downloadFileAsync(MODEL_URL, staging, { idempotent: true });

    if (staging.size !== MODEL_SIZE) throw new Error("Whisper model download is incomplete.");

    if (model.exists) model.delete();

    await staging.move(model);

    return model.uri;
  } finally {
    // Moving a File object also changes its URI.
    const partial = new File(directory, `${MODEL_NAME}.download`);

    if (partial.exists) partial.delete();
  }
}

export function prepareModel(): Promise<string> {
  download ??= installModel().finally(() => {
    download = undefined;
  });

  return download;
}

export async function loadModel(signal: AbortSignal): Promise<WhisperContext | undefined> {
  if (signal.aborted) return undefined;

  const { promise, resolve } = Promise.withResolvers<undefined>();
  const stop = () => resolve(undefined);

  signal.addEventListener("abort", stop, { once: true });

  let filePath: string | undefined;

  try {
    filePath = await Promise.race([prepareModel(), promise]);
  } finally {
    signal.removeEventListener("abort", stop);
  }

  if (!filePath || signal.aborted) return undefined;

  const { initWhisper } = await import("whisper.rn/index");

  if (signal.aborted) return undefined;

  return initWhisper({ filePath });
}
