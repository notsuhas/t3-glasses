import type { TSettings } from "../settings/index.ts";

type TButtonSettings = Pick<TSettings["triggers"], "captureButton" | "touchpadDoubleTap">;

type TInputSource = "capture-button" | "touchpad";

type TInputSources =
  | { kind: "skip" }
  | { kind: "request"; sources: readonly [TInputSource, ...TInputSource[]] };

export function deriveInputSources(settings: TButtonSettings): TInputSources {
  const { captureButton, touchpadDoubleTap } = settings;

  if (captureButton && touchpadDoubleTap) {
    return { kind: "request", sources: ["capture-button", "touchpad"] };
  }

  if (captureButton) return { kind: "request", sources: ["capture-button"] };
  if (touchpadDoubleTap) return { kind: "request", sources: ["touchpad"] };

  return { kind: "skip" };
}
