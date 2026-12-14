import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

import { audio, deriveMicCheck, deriveMicPlan } from "@repo/native-audio";

import { t } from "../../i18n/setup.ts";
import { useSettings } from "../preferences.ts";
import { useSession } from "../session.ts";
import { useDevice, useWearable } from "./device.ts";

function unavailable() {
  useSession.getState().notify(t("glasses.audioUnavailable"));
}

export function monitor() {
  let levels: number[] = [];
  let tested = false;

  const listeners = [
    audio.addListener("onCaptureState", (event) => useDevice.setState({ source: event.source })),
    audio.addListener("onInterruption", (event) => {
      if (event.phase !== "began" && !event.resumed) unavailable();
    }),
    audio.addListener("onRouteChange", () => {
      levels = [];
      tested = false;
    }),
    audio.addListener("onCaptureLevel", (event) => {
      if (tested || event.source !== "glasses") return;

      levels.push(event.rms);

      const check = deriveMicCheck(levels);

      tested = check !== "pending";

      if (check !== "silent") return;

      useDevice.setState({ silent: true });
      useSession.getState().notify(t("glasses.micFallback"));
    }),
  ];

  return () => listeners.forEach((listener) => listener.remove());
}

export function useMic() {
  const { active } = useWearable();

  const [listeningMode, micSource, demo, micEnabled] = useSettings(
    useShallow((state) => [
      state.settings.speech.listeningMode,
      state.settings.glasses.micSource,
      state.demo,
      state.micEnabled,
    ]),
  );

  const [talking, silent, voiceMuted] = useDevice(
    useShallow((state) => [state.talking, state.silent, state.voiceMuted]),
  );

  const plan = deriveMicPlan({
    listening: listeningMode === "on-demand" ? "onDemand" : listeningMode,
    turnActive: talking,
    glassesConnected: !!active && micSource !== "phone",
    glassesMicSilent: silent,
  });

  const source = plan.open ? plan.source : null;
  const enabled = !demo && !voiceMuted && (micEnabled || talking);

  useEffect(monitor, []);

  useEffect(() => {
    useDevice.setState({ silent: false });
  }, [active?.deviceId, listeningMode]);

  useEffect(() => {
    if (!enabled || !source) return;

    const selected = source;

    let cancelled = false;

    async function capture() {
      if (!micEnabled && !(await audio.requestMicPermission())) return unavailable();
      if (cancelled) return;

      await audio.startCapture({ source: selected, voiceProcessing: true });
    }

    void capture().catch(unavailable);

    return () => {
      cancelled = true;
      void audio.stopCapture().catch(unavailable);
    };
  }, [enabled, source, micEnabled]);
}
