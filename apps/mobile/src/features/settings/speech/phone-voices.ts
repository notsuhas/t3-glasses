import { useQuery } from "@tanstack/react-query";
import { getAvailableVoicesAsync, type Voice } from "expo-speech";

import type { TTranslate } from "../../../i18n/keys.ts";
import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";

const key = ["settings", "phone-voices"];

export function usePhoneVoices() {
  return useQuery({ queryKey: key, queryFn: getAvailableVoicesAsync, staleTime: 60_000 });
}

export function findPhoneVoice(voices: Voice[], value: string | null) {
  if (!value) return;

  return (
    voices.find((voice) => voice.identifier === value) ??
    voices.find((voice) => voice.name.toLocaleLowerCase() === value.toLocaleLowerCase())
  );
}

function voiceLabel(voices: Voice[], id: string | null, t: TTranslate) {
  if (!id) return t("assistant.defaultVoice");

  const voice = findPhoneVoice(voices, id);

  if (voice) return voice.name;

  return voices.length ? t("speech.voiceUnavailable") : optionLabel(id);
}

export function useVoiceLabel() {
  const { t } = useTranslation();
  const id = useSettings((state) => state.settings.speech.voiceId);
  const { data = [] } = usePhoneVoices();

  return voiceLabel(data, id, t);
}
