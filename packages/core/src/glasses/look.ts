import type { TSettings } from "../settings/index.ts";
import { stripAddress } from "../speech/address.ts";

interface ILookSettings {
  assistantName: string;
  lookStrictness: TSettings["glasses"]["lookStrictness"];
  captureButton?: boolean;
}

type TLookTrigger = "voice" | "capture-double-press" | "look";

type TLookIntent = "none" | "warm" | "look";

const EXPLICIT_LOOK =
  /^(?:look\s+at\s+(?:this|that|what i(?:'m| am) pointing at)|take\s+a\s+look(?:\s+at\s+(?:this|that))?|what\s+am\s+i\s+looking\s+at|take\s+a\s+(?:photo|picture)(?:\s+of\s+(?:this|that))?)(?=\s*(?:[,.!?]|$)|\s+and\b)/iu;

const DEICTIC_LOOK =
  /^(?:what(?:'s| is)\s+(?:this|that)|do you know what\s+(?:this|that)\s+is)[.!?]*$/iu;

const DEICTIC_WORD = /\b(?:this|that)\b/iu;

export function deriveLookIntent(
  transcript: string,
  settings: ILookSettings,
  trigger: TLookTrigger = "voice",
): TLookIntent {
  if (trigger === "look") return "look";
  if (trigger === "capture-double-press") return settings.captureButton ? "look" : "none";

  const request = stripAddress(transcript, settings.assistantName);

  if (/^look[.!?]*$/iu.test(request) || EXPLICIT_LOOK.test(request)) return "look";
  if (settings.lookStrictness === "explicit") return "none";
  if (DEICTIC_LOOK.test(request)) return "look";

  return DEICTIC_WORD.test(request) ? "warm" : "none";
}
