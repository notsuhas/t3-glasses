import { router } from "expo-router";

import { useTranslation } from "../../../i18n/setup.ts";
import { useWearable } from "../../../state/native/device.ts";
import { useField } from "../../../state/preferences.ts";
import { Switch } from "../../../ui/controls/Switch.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Options } from "../controls/Options.tsx";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";

export function Wear() {
  const field = useField();
  const { t } = useTranslation();

  const { device, glasses } = useWearable();

  return (
    <Page title={t("common.glasses")}>
      <Section>
        <Row
          icon="eyeglasses"
          label={glasses.name}
          detail={
            device === "phone"
              ? t("speech.notConnected")
              : t("speech.connectedBatteryBattery", { battery: glasses.battery })
          }
          onPress={() => router.push("/glasses")}
        />
      </Section>

      <Select
        {...field("speech", "listeningMode")}
        title={t("speech.micSource")}
        options={["glasses", "phone", "on-demand"]}
        note={t("speech.glassesMicKeepsTheGlassesInCall")}
      />

      <Options
        title={t("speech.cameraTrigger")}
        {...field("glasses", "lookStrictness")}
        options={[
          ["explicit", t("speech.sayLookToAttachAPhoto")],
          ["deictic", t("speech.warmUpTheCameraBeforeYouAsk")],
        ]}
      >
        <Select
          inline
          title={t("speech.photoResolution")}
          {...field("glasses", "photoResolution")}
          note={t("speech.smallerPhotosUploadFaster")}
          options={["1080p", "720p", "full"]}
        />

        <Toggle
          {...field("glasses", "streamOverWifi")}
          label={t("speech.streamOverWiFi")}
          detail={t("speech.useMoreBatteryForLiveVideo")}
        />
      </Options>

      <Select
        {...field("glasses", "sessionBehavior")}
        title={t("speech.session")}
        options={["while-needed", "always"]}
        note={t("speech.keepingASessionOpenStartsFasterBut")}
      />

      <Row
        label={t("speech.useMockGlasses")}
        detail={t("speech.tryControlsWithoutAPairedDevice")}
        end={<Switch label={t("speech.useMockGlasses")} {...field("glasses", "mock")} />}
      />
    </Page>
  );
}
