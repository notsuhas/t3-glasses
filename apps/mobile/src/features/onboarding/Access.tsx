import { requestPermissionsAsync } from "expo-notifications";
import { useState } from "react";

import { audio } from "@repo/native-audio";

import { t } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";

export function Access() {
  const [mic, setMic] = useState(false);
  const [notifications, setNotifications] = useState(false);

  return (
    <Section>
      <Row
        icon="mic"
        label={t("onboarding.microphone")}
        detail={t("onboarding.hearYourRequestsAndWakePhrase")}
        selected={mic}
        onPress={() => {
          void audio
            .requestMicPermission()
            .then((granted) => {
              setMic(granted);
              useSettings.getState().update({ micEnabled: granted });
            })
            .catch(() => setMic(false));
        }}
      />
      <Row
        icon="bell"
        label={t("onboarding.notifications")}
        detail={t("onboarding.getResultsWhenYourGlassesAreOff")}
        selected={notifications}
        onPress={() => {
          void requestPermissionsAsync()
            .then((result) => setNotifications(result.granted))
            .catch(() => setNotifications(false));
        }}
      />
    </Section>
  );
}
