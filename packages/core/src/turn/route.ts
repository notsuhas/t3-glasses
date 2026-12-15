import type { TSettings } from "../settings/schema.ts";

export type TRealtimeEngine = Exclude<TSettings["speech"]["realtime"], "off">;

export type TTurnRoute =
  | { kind: "realtime"; engine: TRealtimeEngine }
  | { kind: "direct"; baseUrl: string; model: string }
  | { kind: "t3" };

interface IRouteSettings {
  speech: Pick<TSettings["speech"], "realtime">;
  brain: Pick<TSettings["brain"], "answers" | "direct">;
}

// The direct model can't see, so look turns stay with T3.
export function deriveTurnRoute(settings: IRouteSettings, look: boolean): TTurnRoute {
  const { realtime } = settings.speech;
  const { answers, direct } = settings.brain;
  const { baseUrl, model } = direct;

  if (realtime !== "off") return { kind: "realtime", engine: realtime };

  if (answers === "direct" && baseUrl && model && !look) return { kind: "direct", baseUrl, model };

  return { kind: "t3" };
}
