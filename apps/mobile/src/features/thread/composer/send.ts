export type TSend = "idle" | "voice" | "ready" | "sending" | "stop";

interface ISendInput {
  draft: boolean;
  sending: boolean;
  running: boolean;
  voice: boolean;
}

export function deriveSend(input: ISendInput): TSend {
  if (input.sending) return "sending";

  if (input.draft) return "ready";

  if (input.running) return "stop";

  return input.voice ? "voice" : "idle";
}
