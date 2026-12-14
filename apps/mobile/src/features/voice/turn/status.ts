import type { SFSymbol } from "expo-symbols";

import type { TStage } from "./stage.ts";

type TTone = "ok" | "violet" | "blue" | "sub";

interface IVoiceStatus {
  icon: SFSymbol;
  size: number;
  tone: TTone;
}

const dot = { icon: "circle.fill", size: 7 } satisfies Partial<IVoiceStatus>;

export function deriveVoiceStatus(stage: TStage, muted: boolean): IVoiceStatus {
  switch (stage) {
    case "dispatched":
      return { icon: "checkmark.circle.fill", size: 15, tone: "ok" };
    case "thinking":
      return { icon: "sparkles", size: 15, tone: "sub" };
    case "speaking":
      return { ...dot, tone: "violet" };
    case "listening":
      return { ...dot, tone: muted ? "sub" : "blue" };
    case "stopped":
      return { ...dot, tone: "sub" };
    default: {
      const exhaustive: never = stage;

      return exhaustive;
    }
  }
}
