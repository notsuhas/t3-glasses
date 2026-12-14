import type { TListeningMode, TMicSource } from "./types.ts";

export interface IMicPlanInput {
  listening: TListeningMode;
  turnActive: boolean;
  glassesConnected: boolean;
  glassesMicSilent: boolean;
}

export type TMicPlan = { open: false } | { open: true; source: TMicSource };

function preferGlasses(input: IMicPlanInput): TMicSource {
  return input.glassesConnected && !input.glassesMicSilent ? "glasses" : "phone";
}

export function deriveMicPlan(input: IMicPlanInput): TMicPlan {
  switch (input.listening) {
    case "glasses":
      return { open: true, source: preferGlasses(input) };
    case "phone":
      return { open: true, source: "phone" };
    case "onDemand":
      return input.turnActive ? { open: true, source: preferGlasses(input) } : { open: false };
    default: {
      const unreachable: never = input.listening;

      return unreachable;
    }
  }
}
