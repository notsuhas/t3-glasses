import { getAvailableVoicesAsync, speak, stop } from "expo-speech";
import { useEffect } from "react";

import { useSettings } from "../../../state/preferences.ts";

export function useSample(active: boolean, reply: string, onEnd: () => void) {
  const { speed, voiceId: voice } = useSettings((state) => state.settings.speech);

  useEffect(() => {
    if (!active || !reply) return;

    let cancelled = false;

    async function play() {
      const voices = await getAvailableVoicesAsync().catch(() => []);

      const match =
        voices.find((item) => item.identifier === voice) ??
        voices.find((item) => item.name.toLowerCase() === String(voice).toLowerCase());

      if (cancelled) return;

      function finish() {
        if (!cancelled) onEnd();
      }

      speak(reply, {
        rate: Number(speed),
        ...(match ? { voice: match.identifier } : {}),
        onDone: finish,
        onStopped: finish,
        onError: finish,
      });
    }

    void play();

    return () => {
      cancelled = true;

      void stop();
    };
  }, [active, reply, speed, voice, onEnd]);
}
