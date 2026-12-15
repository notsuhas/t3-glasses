import { router } from "expo-router";
import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

import { deriveInputSources, deriveSessionNeed } from "@repo/core/glasses";
import { createPressDebouncer, glasses, type TInputSource } from "@repo/native-glasses";

import { schedule } from "../../platform/clock.ts";
import { useSettings } from "../preferences.ts";
import { hush } from "../speech/speech.ts";
import { startTurn } from "../speech/turn.ts";
import { useDevice, useWearable, wearableError } from "./device.ts";

export function useGlassesSession() {
  const { active, session } = useWearable();
  const lookInProgress = useDevice((state) => state.looking);
  const needed = useSettings((state) => deriveSessionNeed(state.settings, { lookInProgress }));

  const [captureButton, touchpadDoubleTap] = useSettings(
    useShallow((state) => [
      state.settings.triggers.captureButton,
      state.settings.triggers.touchpadDoubleTap,
    ]),
  );

  const id = active?.deviceId;

  useEffect(() => {
    if (!id || !needed) return;

    void glasses.startSession(id).catch(wearableError);

    return () => {
      void glasses.stopSession().catch(wearableError);
    };
  }, [id, needed]);

  useEffect(() => {
    const inputs = deriveInputSources({ captureButton, touchpadDoubleTap });

    if (session !== "started" || inputs.kind === "skip") return;

    const sources: TInputSource[] = inputs.sources.map((item) =>
      item === "capture-button" ? "captureButton" : "captouch",
    );

    const presses = createPressDebouncer({
      schedule: (delay, run) => schedule(run, delay),
      onPress: (press) => {
        if (press === "hold") {
          hush();

          return;
        }

        if (press === "doublePress") router.push("/glasses");
        else startTurn();
      },
    });

    const listener = glasses.addListener("onInput", (event) => {
      if (event.type === "capture") presses.press(event.press, event.timestampMs);
      if (event.type === "select" && event.source === "captouch") hush();
    });

    void glasses.addInputs(sources).catch(wearableError);

    return () => {
      listener.remove();
      presses.dispose();
      void glasses.removeInputs().catch(wearableError);
    };
  }, [captureButton, touchpadDoubleTap, session]);
}
