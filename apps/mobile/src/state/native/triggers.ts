import { router } from "expo-router";
import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

import { deriveSpeechEngines } from "@repo/core/settings";
import type { ITriggerEvent } from "@repo/core/slots";

import { triggers } from "../../adapters.ts";
import { t } from "../../i18n/setup.ts";
import { useSettings } from "../preferences.ts";
import { useSession } from "../session.ts";
import { useDevice } from "./device.ts";
import { awaitWakeWord, hush } from "./speech.ts";

function openVoice() {
  if (!useDevice.getState().talking) router.push("/voice");
}

// Cancel needs a confirmed run choice, which the voice turn doesn't make yet.
function handleTrigger(kind: ITriggerEvent["kind"]) {
  switch (kind) {
    case "talk":
    case "look":
      return openVoice();
    case "stop":
      return hush();
    case "cancel":
      return;
    default: {
      const exhaustive: never = kind;

      return exhaustive;
    }
  }
}

async function followTriggers(signal: AbortSignal) {
  for await (const event of triggers.events(signal)) handleTrigger(event.kind);
}

export function useTriggers() {
  const [source, talking] = useDevice(useShallow((state) => [state.source, state.talking]));

  const [stt, wakeWord, language, phrase, sensitivity, modelId] = useSettings(
    useShallow(({ settings }) => {
      const engines = deriveSpeechEngines(settings);

      return [
        engines.stt,
        engines.wakeWord,
        settings.speech.language,
        settings.assistant.wakePhrase,
        settings.triggers.wakeSensitivity,
        settings.triggers.wakeWordModel,
      ];
    }),
  );

  useEffect(() => {
    const controller = new AbortController();

    void followTriggers(controller.signal).catch(() => undefined);

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!wakeWord || !source || talking) return;

    const controller = new AbortController();
    const options = { phrase, sensitivity, ...(modelId ? { modelId } : {}) };

    const unavailable = () => {
      if (!controller.signal.aborted) useSession.getState().notify(t("glasses.audioUnavailable"));
    };

    void awaitWakeWord({ stt, wakeWord }, language, options, controller.signal, openVoice).catch(
      unavailable,
    );

    return () => controller.abort();
  }, [stt, wakeWord, source, talking, language, phrase, sensitivity, modelId]);
}
