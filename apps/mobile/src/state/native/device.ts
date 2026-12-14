import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

import {
  glasses,
  type IGlassesDevice,
  type TRegistrationState,
  type TSessionState,
} from "@repo/native-glasses";

import { t } from "../../i18n/setup.ts";
import { useSettings } from "../preferences.ts";
import { useSession } from "../session.ts";

interface IDevice {
  source?: "phone" | "glasses" | null;
  registration: TRegistrationState;
  devices: IGlassesDevice[];
  session: TSessionState;
  looking: boolean;
  talking: boolean;
  voiceMuted: boolean;
  silent: boolean;
}

export const useDevice = create<IDevice>(() => ({
  registration: "unavailable",
  devices: [],
  session: "idle",
  looking: false,
  talking: false,
  voiceMuted: false,
  silent: false,
}));

export function wearableError() {
  useSession.getState().notify(t("glasses.unavailable"));
}

export function register() {
  void glasses.startRegistration().catch(wearableError);
}

export function useWearable() {
  const [registration, devices, session] = useDevice(
    useShallow((state) => [state.registration, state.devices, state.session]),
  );

  const [deviceId, mock] = useSettings(
    useShallow(({ settings }) => [settings.glasses.deviceId, settings.glasses.mock]),
  );

  const active = devices.find(
    (item) => item.linkState === "connected" && (!deviceId || item.deviceId === deviceId),
  );

  const name = active?.name ?? t("common.glasses");

  const battery =
    active?.batteryLevel == null
      ? t("options.unknown")
      : t("glasses.percent", { level: active.batteryLevel });

  return {
    active,
    registered: registration === "registered" || !!active,
    device: active ? (mock ? "mock" : "glasses") : "phone",
    glasses: { name, battery },
    session,
  };
}
