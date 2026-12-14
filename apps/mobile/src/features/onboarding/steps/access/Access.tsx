import { getPermissionsAsync, requestPermissionsAsync } from "expo-notifications";
import { useEffect, useState } from "react";

import { audio } from "@repo/native-audio";

import { useTranslation } from "../../../../i18n/setup.ts";
import { useSettings } from "../../../../state/preferences.ts";
import { haptics } from "../../../../ui/motion/haptics.ts";
import { Row } from "../../../../ui/primitives/Row.tsx";
import { Section } from "../../../../ui/primitives/Section.tsx";
import { Badge } from "../../art/Badge.tsx";
import { deriveAccessAction, type TGrant } from "../../flow/model.ts";
import { useFlowApi } from "../../flow/store.ts";
import { useActions } from "../../flow/use-actions.ts";
import { Frame } from "../Frame.tsx";
import { Grant } from "./Grant.tsx";

interface INotificationPermission {
  granted: boolean;
  canAskAgain: boolean;
}

function toGrant(permission: INotificationPermission): TGrant {
  if (permission.granted) return "granted";

  return permission.canAskAgain ? "unknown" : "denied";
}

function settle(granted: boolean) {
  if (granted) haptics.runFinished();
  else haptics.runFailed();

  return granted ? "granted" : "denied";
}

async function requestMic() {
  const granted = await audio.requestMicPermission().catch(() => false);

  useSettings.getState().update({ micEnabled: granted });

  return settle(granted);
}

async function requestNotifications() {
  const result = await requestPermissionsAsync().catch(() => ({ granted: false }));

  return settle(result.granted);
}

export function Access() {
  const { t } = useTranslation();
  const { advance } = useFlowApi();
  const micEnabled = useSettings((state) => state.micEnabled);
  const [mic, setMic] = useState<TGrant>(micEnabled ? "granted" : "unknown");
  const [bell, setBell] = useState<TGrant>("unknown");
  const action = deriveAccessAction([mic, bell]);

  useEffect(() => {
    void getPermissionsAsync()
      .then((permission) => setBell(toGrant(permission)))
      .catch(() => setBell("unknown"));
  }, []);

  async function askMic() {
    setMic("asking");
    setMic(await requestMic());
  }

  async function askBell() {
    setBell("asking");
    setBell(await requestNotifications());
  }

  async function allowAll() {
    if (mic === "unknown") await askMic();

    if (bell === "unknown") await askBell();
  }

  useActions({
    label: t(action === "continue" ? "common.continue" : "onboarding.allowAll"),
    status: action === "busy" ? "busy" : "idle",
    onPress: () => {
      if (action === "continue") advance();
      else void allowAll();
    },
    links: action === "allow" ? [{ label: t("onboarding.notNow"), onPress: advance }] : [],
  });

  return (
    <Frame
      art={<Badge icon="hand.raised" status={action === "continue" ? "done" : "idle"} />}
      title={t("onboarding.allowAccess")}
      body={t("onboarding.accessBody")}
    >
      <Section>
        <Row
          icon="mic"
          label={t("onboarding.microphone")}
          detail={t("onboarding.hearYourRequestsAndWakePhrase")}
          end={<Grant grant={mic} label={t("onboarding.microphone")} onAsk={() => void askMic()} />}
        />

        <Row
          icon="bell"
          label={t("onboarding.notifications")}
          detail={t("onboarding.getResultsWhenYourGlassesAreOff")}
          end={
            <Grant
              grant={bell}
              label={t("onboarding.notifications")}
              onAsk={() => void askBell()}
            />
          }
        />
      </Section>
    </Frame>
  );
}
