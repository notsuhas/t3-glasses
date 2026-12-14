import type { TSettings } from "../settings/index.ts";
import { deriveInputSources } from "./input.ts";

interface ISessionSettings {
  triggers: Pick<TSettings["triggers"], "captureButton" | "touchpadDoubleTap">;
  glasses: Pick<TSettings["glasses"], "sessionBehavior">;
}

interface ISessionState {
  lookInProgress?: boolean;
  glassesSpeechActive?: boolean;
  streamActive?: boolean;
}

export function deriveSessionNeed(settings: ISessionSettings, state: ISessionState): boolean {
  return (
    settings.glasses.sessionBehavior === "always" ||
    state.lookInProgress === true ||
    state.glassesSpeechActive === true ||
    state.streamActive === true ||
    deriveInputSources(settings.triggers).kind === "request"
  );
}
