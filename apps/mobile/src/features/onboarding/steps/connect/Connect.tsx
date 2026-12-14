import { getStringAsync } from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from "react-native-reanimated";

import { useTranslation } from "../../../../i18n/setup.ts";
import { useSettings } from "../../../../state/preferences.ts";
import { pair } from "../../../../state/t3/pair.ts";
import { haptics } from "../../../../ui/motion/haptics.ts";
import { motion } from "../../../../ui/motion/tokens.ts";
import { Row } from "../../../../ui/primitives/Row.tsx";
import { Section } from "../../../../ui/primitives/Section.tsx";
import { space } from "../../../../ui/theme/tokens.ts";
import { Server } from "../../../settings/connection/Server.tsx";
import { Badge } from "../../art/Badge.tsx";
import { deriveConnectAction, type TStatus } from "../../flow/model.ts";
import { useFlowApi } from "../../flow/store.ts";
import { useActions } from "../../flow/use-actions.ts";
import { Frame } from "../Frame.tsx";
import { PairField } from "./PairField.tsx";

const styles = StyleSheet.create({ stack: { gap: space.xs } });

const enter = FadeIn.duration(motion.ENTER).easing(motion.EASE_OUT);
const leave = FadeOut.duration(motion.EXIT);

function errorKey(status: TStatus, empty: boolean) {
  if (status !== "error") return undefined;

  return empty ? "onboarding.pasteEmpty" : "onboarding.pairingFailed";
}

function scan() {
  router.push({ pathname: "/settings/add", params: { method: "qr" } });
}

function chooseDemo() {
  useSettings.getState().update({ demo: true });
}

export function Connect() {
  const { t } = useTranslation();
  const { advance } = useFlowApi();
  const paired = useSettings((state) => state.demo || !!state.settings.connection.activeServerId);
  const [link, setLink] = useState("");
  const [status, setStatus] = useState<TStatus>("idle");
  const [empty, setEmpty] = useState(false);
  const action = deriveConnectAction(paired, link, status);
  const error = errorKey(status, empty);

  function fail(clipboard: boolean) {
    setEmpty(clipboard);
    setStatus("error");
    haptics.runFailed();
  }

  async function connect(value: string) {
    if (!value.trim()) {
      fail(true);

      return;
    }

    setStatus("busy");

    try {
      await pair(value.trim());
      setStatus("done");
      haptics.runFinished();
    } catch {
      fail(false);
    }
  }

  async function paste() {
    const value = await getStringAsync();

    setLink(value);
    await connect(value);
  }

  const labels = {
    continue: t("common.continue"),
    connect: t("onboarding.connect"),
    paste: t("onboarding.pasteLink"),
    busy: t("onboarding.connecting"),
  };

  useActions({
    label: labels[action],
    status: action === "busy" ? "busy" : "idle",
    onPress: () => {
      if (action === "continue") advance();
      else if (action === "connect") void connect(link);
      else if (action === "paste") void paste();
    },
    links: paired
      ? []
      : [
          {
            label: t("onboarding.useDemoServer"),
            onPress: () => {
              chooseDemo();
              advance();
            },
          },
        ],
  });

  return (
    <Frame
      art={<Badge icon="server.rack" status={paired ? "done" : status} />}
      title={t("onboarding.connectYourT3")}
      body={t(paired ? "onboarding.connectedBody" : "onboarding.connectBody")}
    >
      <LayoutAnimationConfig skipEntering>
        {paired ? (
          <Animated.View key="paired" entering={enter} exiting={leave}>
            <Server />
          </Animated.View>
        ) : (
          <Animated.View key="pair" entering={enter} exiting={leave} style={styles.stack}>
            <PairField
              value={link}
              error={error && t(error)}
              editable={status !== "busy"}
              onChange={(value) => {
                setLink(value);

                if (status === "error") setStatus("idle");
              }}
              onSubmit={() => void connect(link)}
            />

            <Section>
              <Row
                icon="qrcode.viewfinder"
                label={t("onboarding.scanQR")}
                detail={t("onboarding.scanQRDetail")}
                onPress={scan}
              />
            </Section>
          </Animated.View>
        )}
      </LayoutAnimationConfig>
    </Frame>
  );
}
