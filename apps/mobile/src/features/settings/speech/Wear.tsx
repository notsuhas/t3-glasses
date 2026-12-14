import { router } from "expo-router";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { glasses } from "../../../state/preview/data.ts";
import { Switch } from "../../../ui/controls/Switch.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Options } from "../controls/Options.tsx";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

export function Wear() {
  const { t } = useTranslation();

  const { device, update } = useSettings();

  return (
    <Page title={t("common.glasses")}>
      <Section>
        <Row
          icon="eyeglasses"
          label={t("common.deviceName", { user: glasses.owner })}
          detail={
            device === "phone"
              ? t("speech.notConnected")
              : t("speech.connectedBatteryBattery", { battery: glasses.battery })
          }
          onPress={() => router.push("/glasses")}
        />
      </Section>

      <Select
        name="mic"
        title={t("speech.micSource")}
        options={["glasses", "phone", "onDemand"]}
        note={t("speech.glassesMicKeepsTheGlassesInCall")}
      />

      <Options
        title={t("speech.cameraTrigger")}
        name="camera"
        options={[
          ["explicitPhraseOnly", t("speech.sayLookToAttachAPhoto")],
          ["alsoThisOrThat", t("speech.warmUpTheCameraBeforeYouAsk")],
        ]}
      >
        <Select
          inline
          title={t("speech.photoResolution")}
          name="resolution"
          note={t("speech.smallerPhotosUploadFaster")}
          options={["value1080p", "value720p", "original"]}
        />

        <Toggle
          name="stream"
          label={t("speech.streamOverWiFi")}
          detail={t("speech.useMoreBatteryForLiveVideo")}
        />
      </Options>

      <Select
        name="session"
        title={t("speech.session")}
        options={["onlyWhileNeeded", "always"]}
        note={t("speech.keepingASessionOpenStartsFasterBut")}
      />

      <Row
        label={t("speech.useMockGlasses")}
        detail={t("speech.tryControlsWithoutAPairedDevice")}
        end={
          <Switch
            label={t("speech.useMockGlasses")}
            value={device === "mock"}
            onChange={(value) => update({ device: value ? "mock" : "phone" })}
          />
        }
      />
    </Page>
  );
}
