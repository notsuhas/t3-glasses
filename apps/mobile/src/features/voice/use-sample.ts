import { getAvailableVoicesAsync, speak, stop } from "expo-speech";
import { useEffect } from "react";

import { useSettings } from "../../state/preferences.ts";

export function useSample(active: boolean, reply: string) {
  const { speed, voiceId: voice } = useSettings((state) => state.settings.speech);

  useEffect(() => {
    if (!active) return;

    let cancelled = false;

    async function play() {
      const voices = await getAvailableVoicesAsync().catch(() => []);
      const match = voices.find((item) => item.name.toLowerCase() === String(voice).toLowerCase());

      if (cancelled) return;

      speak(reply, { rate: Number(speed), ...(match ? { voice: match.identifier } : {}) });
    }

    void play();

    return () => {
      cancelled = true;

      void stop();
    };
  }, [active, reply, speed, voice]);
}
