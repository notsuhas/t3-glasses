export type TSend = "idle" | "ready" | "sending" | "stop";

interface ISendInput {
  draft: boolean;
  sending: boolean;
  running: boolean;
}

export function deriveSend(input: ISendInput): TSend {
  if (input.sending) return "sending";

  if (input.draft) return "ready";

  if (input.running) return "stop";

  return "idle";
}
