import { RPC } from "../protocol/constants.ts";
import { parseShellItem, shellSequence, type TShellItem } from "../schemas/shell.ts";
import { parseThreadItem, threadSequence, type TThreadItem } from "../schemas/thread.ts";
import type { IStreamSpec } from "./streams.ts";

export function shellStream(): IStreamSpec<TShellItem> {
  return {
    tag: RPC.subscribeShell,
    payload: (afterSequence) => (afterSequence === undefined ? {} : { afterSequence }),
    parse: parseShellItem,
    sequence: shellSequence,
  };
}

export function threadStream(threadId: string): IStreamSpec<TThreadItem> {
  return {
    tag: RPC.subscribeThread,
    payload: (afterSequence) => ({
      threadId,
      acceptTextDeltas: true,
      ...(afterSequence === undefined ? {} : { afterSequence }),
    }),
    parse: parseThreadItem,
    sequence: threadSequence,
  };
}
