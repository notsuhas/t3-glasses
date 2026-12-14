import { z } from "zod";

import { FRAME } from "./constants.ts";

const requestId = z.union([z.string(), z.number()]).transform(String);

const failureCause = z.union([
  z.object({ _tag: z.literal("Fail"), error: z.unknown() }),
  z.object({ _tag: z.literal("Die"), defect: z.unknown() }),
  z.object({ _tag: z.literal("Interrupt") }),
  z.object({ _tag: z.string() }),
]);

const exitSchema = z.discriminatedUnion("_tag", [
  z.object({ _tag: z.literal("Success"), value: z.unknown() }),
  z.object({ _tag: z.literal("Failure"), cause: z.array(failureCause) }),
]);

const serverFrame = z.discriminatedUnion("_tag", [
  z.object({ _tag: z.literal(FRAME.chunk), requestId, values: z.array(z.unknown()) }),
  z.object({ _tag: z.literal(FRAME.exit), requestId, exit: exitSchema }),
  z.object({ _tag: z.literal(FRAME.defect), defect: z.unknown() }),
  z.object({ _tag: z.literal(FRAME.pong) }),
]);

export type TServerFrame = z.infer<typeof serverFrame>;

export type TExit = z.infer<typeof exitSchema>;

export type TFailureCause = z.infer<typeof failureCause>;

export type TClientFrame =
  | { _tag: "Request"; id: string; tag: string; payload: unknown; headers: [] }
  | { _tag: "Ack" | "Interrupt"; requestId: string }
  | { _tag: "Ping" };

// Unknown or malformed frames are dropped, never thrown.
export function parseServerFrames(text: string): TServerFrame[] {
  const decoded = parseJson(text);

  const items = Array.isArray(decoded) ? decoded : [decoded];

  return items.flatMap((item) => {
    const parsed = serverFrame.safeParse(item);

    return parsed.success ? [parsed.data] : [];
  });
}

export function encodeClientFrame(frame: TClientFrame): string {
  return JSON.stringify(frame);
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
