import { useEffect } from "react";
import { useSharedValue } from "react-native-reanimated";

import { audio } from "@repo/native-audio";

import { deriveMicLevel } from "./motion.ts";

type TLevelEvent = "onCaptureLevel" | "onPlaybackLevel";

function useAudioLevel(event: TLevelEvent, enabled: boolean) {
  const level = useSharedValue(0);
  const live = useSharedValue(false);

  useEffect(() => {
    if (!enabled) return;

    const listener = audio.addListener(event, (sample: { rms: number }) => {
      live.set(true);
      level.set(deriveMicLevel(sample.rms));
    });

    return () => {
      listener.remove();
      level.set(0);
      live.set(false);
    };
  }, [enabled, event, level, live]);

  return { level, live };
}

export function useCaptureLevel(enabled: boolean) {
  return useAudioLevel("onCaptureLevel", enabled).level;
}

// `live` stays false for TTS that bypasses native-audio, e.g. system speech.
export function usePlaybackLevel(enabled: boolean) {
  return useAudioLevel("onPlaybackLevel", enabled);
}
