import { assertNever } from "../never.ts";
import { FRAME } from "./constants.ts";
import { decodeExit } from "./exit.ts";
import type { TServerFrame } from "./frames.ts";
import { failAllCalls, type IPendingCalls, settleCall } from "./pending-calls.ts";

export function dispatchServerFrame(calls: IPendingCalls, frame: TServerFrame): void {
  switch (frame._tag) {
    case FRAME.chunk:
      return deliverChunk(calls, frame.requestId, frame.values);
    case FRAME.exit:
      return settleCall(calls, frame.requestId, decodeExit(frame.exit));
    case FRAME.defect:
      return failAllCalls(calls);
    case FRAME.pong:
      return;
    default:
      return assertNever(frame);
  }
}

// Each chunk is acked so the server sends the next one.
function deliverChunk(calls: IPendingCalls, id: string, values: readonly unknown[]): void {
  const entry = calls.entries.get(id);

  if (entry?.kind !== "stream") return;

  entry.handlers.onValues(values);
  calls.write({ _tag: FRAME.ack, requestId: id });
}
