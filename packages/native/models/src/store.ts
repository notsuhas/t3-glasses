import { Directory, File, Paths } from "expo-file-system";

import { planFetch, type IModelFile } from "./plan.ts";

export type TModelFetch =
  | { kind: "ready" }
  | { kind: "failed"; file: string; reason: "download" | "checksum"; cause?: unknown };

const DIGEST = "SHA-256";

// Cache, not documents: models are re-downloadable and must stay out of backups.
export async function ensureModelFiles(
  folder: string,
  files: readonly IModelFile[],
  signal: AbortSignal,
): Promise<TModelFetch> {
  const directory = new Directory(Paths.cache, folder);

  directory.create({ idempotent: true, intermediates: true });

  const sizes = files.map((entry) => present(new File(directory, entry.name)));

  for (const entry of planFetch(files, sizes)) {
    const outcome = await download(entry, new File(directory, entry.name), signal);

    if (outcome.kind === "failed") return outcome;
  }

  return { kind: "ready" };
}

export function modelFileUri(folder: string, entry: IModelFile): string {
  return new File(Paths.cache, folder, entry.name).uri;
}

function present(file: File): number | null {
  return file.exists ? file.size : null;
}

async function download(
  entry: IModelFile,
  target: File,
  signal: AbortSignal,
): Promise<TModelFetch> {
  let file: File;

  try {
    file = await File.downloadFileAsync(entry.url, target, { idempotent: true, signal });
  } catch (cause) {
    signal.throwIfAborted();

    return { kind: "failed", file: entry.name, reason: "download", cause };
  }

  if ((await file.digest(DIGEST)) === entry.sha256) return { kind: "ready" };

  file.delete();

  return { kind: "failed", file: entry.name, reason: "checksum" };
}
