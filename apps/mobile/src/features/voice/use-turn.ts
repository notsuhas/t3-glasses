import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Presets } from "react-native-pulsar";

import { schedule } from "../../platform/clock.ts";
import { useDevice } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { useCaptureLevel } from "../../ui/art/orb/use-capture-level.ts";
import { haptics, useHapticPattern } from "../../ui/motion/haptics.ts";
import { back } from "../../ui/navigation/actions.ts";
import { useLook } from "./look/use-look.ts";
import type { TStage } from "./turn/stage.ts";

const listenMs = 3700;
const thinkMs = 1600;

function useTalking(live: boolean, capturing: boolean, voiceMuted: boolean) {
  useEffect(() => {
    if (!live) return;

    useDevice.setState({ talking: capturing, voiceMuted });
  }, [capturing, live, voiceMuted]);

  useEffect(() => {
    if (!live) return;

    return () => useDevice.setState({ talking: false, voiceMuted: false });
  }, [live]);
}

function useClearOnBlur(focused: boolean, clear: () => void) {
  useEffect(() => {
    if (!focused) clear();
  }, [clear, focused]);
}

function useDemoStages(active: boolean, stage: TStage, advance: (stage: TStage) => void) {
  useEffect(() => {
    if (!active) return;

    if (stage === "listening") return schedule(() => advance("thinking"), listenMs);
    if (stage === "thinking") return schedule(() => advance("dispatched"), thinkMs);
  }, [active, stage, advance]);
}

function useStartFeedback(listening: boolean) {
  const startFeedback = useHapticPattern("startTalking");

  useEffect(() => {
    if (listening) startFeedback();
  }, [listening, startFeedback]);
}

function useStage(replying: boolean, clear: () => void) {
  const [stage, setStage] = useState<TStage>(replying ? "speaking" : "listening");
  const [muted, setMuted] = useState(false);

  const reset = useCallback(
    (next: TStage) => {
      setStage(next);
      setMuted(false);
      clear();
    },
    [clear],
  );

  const stop = useCallback(() => reset("stopped"), [reset]);
  const listen = useCallback(() => reset("listening"), [reset]);

  const toggleMute = useCallback(() => {
    Presets.System.selection();
    setMuted((value) => !value);
  }, []);

  return { stage, setStage, muted, stop, listen, toggleMute };
}

interface ITurnEffects {
  focused: boolean;
  demo: boolean;
  stage: TStage;
  muted: boolean;
  capturing: boolean;
  setStage: (stage: TStage) => void;
  clear: () => void;
}

function useTurnEffects(turn: ITurnEffects) {
  const { focused, demo, stage, muted, capturing, setStage, clear } = turn;
  const listening = stage === "listening";

  useTalking(focused && !demo, capturing, listening && muted);
  useClearOnBlur(focused, clear);
  useDemoStages(focused && demo && !muted, stage, setStage);
  useStartFeedback(focused && listening);
}

function useControls(stop: () => void, capture: () => Promise<void>) {
  const stopFeedback = useHapticPattern("stopTalking");

  const stopFromControls = useCallback(() => {
    stopFeedback();
    stop();
  }, [stop, stopFeedback]);

  const close = useCallback(() => {
    haptics.sheetCommit();
    stop();
    back();
  }, [stop]);

  const requestLook = useCallback(() => {
    Presets.System.selection();
    void capture();
  }, [capture]);

  return { stopFromControls, close, requestLook };
}

export function useVoiceTurn(focused: boolean) {
  const { id, sample } = useLocalSearchParams<{ id?: string; sample?: string }>();
  const demo = useSettings((state) => state.demo);
  const { look, capture, clear } = useLook(demo);
  const { stage, setStage, muted, stop, listen, toggleMute } = useStage(!!(id || sample), clear);
  const capturing = stage === "listening" && focused && !demo && !muted;
  const level = useCaptureLevel(capturing);

  useTurnEffects({ focused, demo, stage, muted, capturing, setStage, clear });

  return {
    ...useControls(stop, capture),
    id,
    sample,
    demo,
    stage,
    muted,
    look,
    clear,
    capturing,
    level,
    stop,
    listen,
    toggleMute,
  };
}
