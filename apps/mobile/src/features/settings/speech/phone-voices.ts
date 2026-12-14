import { useQuery } from "@tanstack/react-query";
import { getAvailableVoicesAsync, type Voice } from "expo-speech";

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

export function useVoiceLabel() {
  const { t } = useTranslation();
  const id = useSettings((state) => state.settings.speech.voiceId);
  const { data = [] } = usePhoneVoices();

  if (!id) return t("assistant.defaultVoice");

  return (
    findPhoneVoice(data, id)?.name ?? (data.length ? t("speech.voiceUnavailable") : optionLabel(id))
  );
}
