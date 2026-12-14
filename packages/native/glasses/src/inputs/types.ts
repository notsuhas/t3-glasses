export type TInputSource = "captouch" | "neuralBand" | "captureButton" | "actionButton";

export type TCapturePress = "shortPress" | "doublePress" | "hold";

export type TInputsState = "inactive" | "activating" | "active" | "deactivating";

interface IInputBase {
  source: TInputSource | "neuralBandDrag" | "unknown";
  timestampMs: number;
}

// A touchpad double tap arrives as `select` from `captouch`.
export type TInputEvent =
  | (IInputBase & { type: "select" })
  | (IInputBase & { type: "back" })
  | (IInputBase & { type: "nav"; direction: "up" | "down" | "left" | "right" })
  | (IInputBase & { type: "button" })
  | (IInputBase & { type: "capture"; press: TCapturePress })
  | (IInputBase & { type: "unknown" });
