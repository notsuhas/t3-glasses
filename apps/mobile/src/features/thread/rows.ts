import type { IThread } from "./model.ts";

export interface IMessageRef {
  id: string;
  role: string;
}

export type TRow =
  | { kind: "loading"; key: string }
  | { kind: "empty"; key: string }
  | { kind: "transcript"; key: string }
  | { kind: "message"; key: string; mine: boolean }
  | { kind: "result"; key: string }
  | { kind: "approval"; key: string }
  | { kind: "feedback"; key: string }
  | { kind: "steer"; key: string }
  | { kind: "turn"; key: string; index: number };

interface IRows {
  status: IThread["status"];
  demo: boolean;
  messages: IMessageRef[] | undefined;
  turns: number;
}

function conversation(demo: boolean, messages: IMessageRef[] | undefined): TRow[] {
  if (demo) return [{ kind: "transcript", key: "transcript" }];

  if (!messages) return [{ kind: "loading", key: "loading" }];

  if (!messages.length) return [{ kind: "empty", key: "empty" }];

  return messages.map((message) => ({
    kind: "message",
    key: message.id,
    mine: message.role === "user",
  }));
}

export function deriveRows(input: IRows): TRow[] {
  const { status, demo, messages, turns } = input;
  const approval = status === "needsApproval";
  const rows = conversation(demo, messages);

  if (rows[0]?.kind === "loading") return rows;

  if (approval) rows.push({ kind: "approval", key: "approval" });
  else if (demo) rows.push({ kind: "result", key: "result" });

  if (!approval) rows.push({ kind: "feedback", key: "feedback" });

  if (status === "running") rows.push({ kind: "steer", key: "steer" });

  for (let index = 0; index < turns; index += 1)
    rows.push({ kind: "turn", key: `turn-${index}`, index });

  return rows;
}

export function sameRow(previous: TRow, next: TRow) {
  if (previous.kind === "message" && next.kind === "message")
    return previous.key === next.key && previous.mine === next.mine;

  return previous.key === next.key && previous.kind === next.kind;
}
