import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";

import { deriveSpeechEngines } from "@repo/core/settings";
import type { ITriggerEvent } from "@repo/core/slots";

import { triggers } from "../../adapters.ts";
import { t } from "../../i18n/setup.ts";
import { useDevice } from "../native/device.ts";
import { useSettings } from "../preferences.ts";
import { useSession } from "../session.ts";
import { awaitWakeWord, hush } from "./speech.ts";
import { startTurn } from "./turn.ts";

function unavailable(signal: AbortSignal) {
  if (!signal.aborted) useSession.getState().notify(t("glasses.audioUnavailable"));
}

// Cancel needs a confirmed run choice, which the glasses turn doesn't make yet.
const actions: Record<ITriggerEvent["kind"], () => void> = {
  talk: () => startTurn(),
  look: () => startTurn(true),
  stop: hush,
  cancel: () => undefined,
};

async function followTriggers(signal: AbortSignal) {
  for await (const event of triggers.events(signal)) actions[event.kind]();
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

  const listening = !!source && !talking;

  useEffect(() => {
    if (!wakeWord || !listening) return;

    const controller = new AbortController();
    const options = { phrase, sensitivity, ...(modelId ? { modelId } : {}) };

    void awaitWakeWord({ stt, wakeWord }, language, options, controller.signal, () =>
      startTurn(),
    ).catch(() => unavailable(controller.signal));

    return () => controller.abort();
  }, [stt, wakeWord, listening, language, phrase, sensitivity, modelId]);
}
