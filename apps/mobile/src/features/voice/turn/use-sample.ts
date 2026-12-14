import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

import { deriveSpeechEngines } from "@repo/core/settings";

import { interruptOnSpeech, say } from "../../../state/native/speech.ts";
import { useSettings } from "../../../state/preferences.ts";

export function useSample(active: boolean, reply: string, onEnd: () => void) {
  const [engine, language, voiceId, speed, bargeIn] = useSettings(
    useShallow(({ settings }) => [
      deriveSpeechEngines(settings).tts,
      settings.speech.language,
      settings.speech.voiceId,
      settings.speech.speed,
      settings.speech.bargeIn,
    ]),
  );

  const playing = active && !!reply;

  useEffect(() => {
    if (!playing) return;

    const controller = new AbortController();
    const voice = { language, speed, ...(voiceId ? { voiceId } : {}) };

    void say(engine, reply, voice, controller.signal)
      .catch(() => undefined)
      .finally(() => {
        if (!controller.signal.aborted) onEnd();
      });

    return () => controller.abort();
  }, [playing, engine, reply, language, speed, voiceId, onEnd]);

  useEffect(() => {
    if (!playing || !bargeIn) return;

    const controller = new AbortController();

    void interruptOnSpeech(controller.signal).catch(() => undefined);

    return () => controller.abort();
  }, [playing, bargeIn]);
}
