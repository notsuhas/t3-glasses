export interface IPlaybackChunk {
  utteranceId: string;
  pcmBase64: string;
  sampleRate: number;
  channels: 1 | 2;
}

export type TPlaybackEnd = "finished" | "stopped" | "bargeIn" | "interrupted";
