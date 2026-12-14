import { useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";

import { deriveSpeechEngines } from "@repo/core/settings";

import { t } from "../../../i18n/setup.ts";
import { listen } from "../../../state/native/speech.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { deriveTranscript, type ITranscriptText } from "./transcript.ts";

const empty: ITranscriptText = { done: "", text: "" };

export function useTranscript(active: boolean) {
  const [transcript, setTranscript] = useState(empty);

  const [engine, language] = useSettings(
    useShallow(({ settings }) => [deriveSpeechEngines(settings).stt, settings.speech.language]),
  );

  useEffect(() => {
    if (!active) return;

    const controller = new AbortController();

    const unavailable = () => {
      if (!controller.signal.aborted) useSession.getState().notify(t("glasses.audioUnavailable"));
    };

    void listen(engine, language, controller.signal, (next) =>
      setTranscript((state) => deriveTranscript(state, next)),
    ).catch(unavailable);

    return () => {
      controller.abort();
      setTranscript(empty);
    };
  }, [active, engine, language]);

  return transcript.text;
}
