import { useFocusEffect } from "expo-router";
import { speak, stop } from "expo-speech";
import { useCallback, useRef, useState } from "react";

import { useTranslation } from "../../../../i18n/setup.ts";

export function useVoicePreview(rate: number, language: string) {
  const { t } = useTranslation();
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const generation = useRef(0);

  const cancel = useCallback(() => {
    if (generation.current === 0) return;

    generation.current += 1;
    setPlaying(false);
    void stop();
  }, []);

  useFocusEffect(useCallback(() => cancel, [cancel]));

  async function play(voice?: string | null) {
    generation.current += 1;

    const current = generation.current;

    const finish = () => {
      if (generation.current === current) setPlaying(false);
    };

    const fail = () => {
      if (generation.current !== current) return;

      setFailed(true);
      finish();
    };

    setFailed(false);
    setPlaying(true);

    try {
      await stop();

      if (generation.current !== current) return;

      speak(t("speech.theLoginTestPassed20TimesIn"), {
        rate,
        language,
        ...(voice ? { voice } : {}),
        onDone: finish,
        onStopped: finish,
        onError: fail,
      });
    } catch {
      fail();
    }
  }

  return { play, cancel, playing, failed };
}
