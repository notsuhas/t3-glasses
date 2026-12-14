import type { SFSymbol } from "expo-symbols";
import { Platform } from "react-native";

import { t } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";

const permissions: [SFSymbol, string, string][] = [
  ["mic", t("onboarding.microphone"), t("onboarding.hearYourRequestsAndWakePhrase")],
  [
    "antenna.radiowaves.left.and.right",
    t("onboarding.bluetooth"),
    t("onboarding.connectToYourGlasses"),
  ],
  [
    "waveform",
    t("onboarding.speechRecognition"),
    t(
      Platform.OS === "ios"
        ? "onboarding.turnYourWordsIntoTextOnIPhone"
        : "onboarding.turnYourWordsIntoTextOnIPhoneAndroid",
    ),
  ],
  ["bell", t("onboarding.notifications"), t("onboarding.getResultsWhenYourGlassesAreOff")],
  ["wifi", t("onboarding.localNetwork"), t("onboarding.reachYourT3ServerOverWiFi")],
];

export function Access() {
  const { values, set } = useSettings();

  return (
    <Section note={t("onboarding.previewOnlyDevicePermissionsWontChange")}>
      {permissions.map(([icon, label, detail]) => {
        const key = "permission." + icon;
        const allowed = Boolean(values[key]);

        return (
          <Row
            key={key}
            label={label}
            icon={icon}
            detail={detail}
            selected={allowed}
            end={!allowed && <Chip label={t("onboarding.allow")} tone="tint" />}
            onPress={() => set({ [key]: !allowed })}
          />
        );
      })}
    </Section>
  );
}
