import { useTranslation } from "../../../i18n/setup.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { usePreference } from "../controls/preference.ts";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";
import { Section } from "../layout/Section.tsx";

export function Wear() {
  const listeningMode = usePreference("speech", "listeningMode");
  const photoResolution = usePreference("glasses", "photoResolution");
  const sessionBehavior = usePreference("glasses", "sessionBehavior");
  const mock = usePreference("glasses", "mock");
  const { t } = useTranslation();

  return (
    <Page title={t("common.glasses")}>
      <Select
        {...listeningMode}
        title={t("speech.micSource")}
        options={["glasses", "phone", "on-demand"]}
        note={t("speech.glassesMicKeepsTheGlassesInCall")}
      />

      <Select
        {...photoResolution}
        title={t("speech.photoResolution")}
        options={["1080p", "720p", "full"]}
      />

      <Select
        {...sessionBehavior}
        title={t("speech.session")}
        options={["while-needed", "always"]}
        note={t("speech.keepingASessionOpenStartsFasterBut")}
      />

      <Section>
        <Toggle
          {...mock}
          label={t("speech.useMockGlasses")}
          detail={t("speech.tryControlsWithoutAPairedDevice")}
        />
      </Section>
    </Page>
  );
}
