export interface IModelFile {
  name: string;
  url: string;
  bytes: number;
  sha256: string;
}

// Size is the cheap presence check; the digest is verified once, right after download.
export function planFetch(
  files: readonly IModelFile[],
  sizes: readonly (number | null)[],
): IModelFile[] {
  return files.filter((file, index) => sizes[index] !== file.bytes);
}
