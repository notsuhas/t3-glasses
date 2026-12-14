import type { TTranscript } from "@repo/core/slots";

export interface ITranscriptText {
  done: string;
  text: string;
}

export function deriveTranscript(state: ITranscriptText, next: TTranscript): ITranscriptText {
  const text = [state.done, next.text.trim()].filter(Boolean).join(" ");

  return { done: next.kind === "final" ? text : state.done, text };
}
