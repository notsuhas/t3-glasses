import { router } from "expo-router";

import { useTranslation } from "../../../i18n/setup.ts";
import { useWearable } from "../../../state/native/device.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Options } from "../controls/Options.tsx";
import { usePreference } from "../controls/preference.ts";
import { Select } from "../controls/Select.tsx";
import { Toggle } from "../controls/Toggle.tsx";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";

export function Wear() {
  const listeningMode = usePreference("speech", "listeningMode");
  const lookStrictness = usePreference("glasses", "lookStrictness");
  const photoResolution = usePreference("glasses", "photoResolution");
  const streamOverWifi = usePreference("glasses", "streamOverWifi");
  const sessionBehavior = usePreference("glasses", "sessionBehavior");
  const mock = usePreference("glasses", "mock");
  const { t } = useTranslation();

  const { device, glasses } = useWearable();

  const status = glasses.battery
    ? t("speech.connectedBatteryBattery", { battery: glasses.battery })
    : t("speech.connected");

  return (
    <Page title={t("common.glasses")}>
      <Section>
        <Row
          icon="eyeglasses"
          label={glasses.name}
          detail={device === "phone" ? t("speech.notConnected") : status}
          onPress={() => router.push("/glasses")}
        />
      </Section>

      <Select
        {...listeningMode}
        title={t("speech.micSource")}
        options={["glasses", "phone", "on-demand"]}
        note={t("speech.glassesMicKeepsTheGlassesInCall")}
      />

      <Options
        title={t("speech.cameraTrigger")}
        {...lookStrictness}
        options={[
          ["explicit", t("speech.sayLookToAttachAPhoto")],
          ["deictic", t("speech.warmUpTheCameraBeforeYouAsk")],
        ]}
      >
        <Select
          inline
          title={t("speech.photoResolution")}
          {...photoResolution}
          note={t("speech.smallerPhotosUploadFaster")}
          options={["1080p", "720p", "full"]}
        />

        <Toggle
          {...streamOverWifi}
          label={t("speech.streamOverWiFi")}
          detail={t("speech.useMoreBatteryForLiveVideo")}
        />
      </Options>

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
