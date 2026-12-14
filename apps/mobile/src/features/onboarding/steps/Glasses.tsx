import { useEffect, useRef, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { register, useDevice } from "../../../state/native/device.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Shades } from "../../../ui/art/Shades.tsx";
import { haptics } from "../../../ui/motion/haptics.ts";
import { layout } from "../../../ui/theme/tokens.ts";
import { Float } from "../art/Float.tsx";
import { Rings } from "../art/Rings.tsx";
import { Status } from "../art/Status.tsx";
import { largeHero } from "../chrome/metrics.ts";
import type { TStatus } from "../flow/model.ts";
import { useFlowApi } from "../flow/store.ts";
import { useActions } from "../flow/use-actions.ts";
import { Frame } from "./Frame.tsx";

const styles = StyleSheet.create({ art: { ...layout.center, alignSelf: "stretch" } });

function glassesStatus(registered: boolean, waiting: boolean): TStatus {
  if (registered) return "done";

  return waiting ? "busy" : "idle";
}

function useRegistered() {
  return useDevice(
    (state) =>
      state.registration === "registered" ||
      state.devices.some((device) => device.linkState === "connected"),
  );
}

function useArrival(registered: boolean) {
  const before = useRef(registered);

  useEffect(() => {
    if (registered && !before.current) haptics.runFinished();

    before.current = registered;
  }, [registered]);
}

export function Glasses() {
  const { t } = useTranslation();
  const { advance } = useFlowApi();
  const { height } = useWindowDimensions();
  const registered = useRegistered();
  const [waiting, setWaiting] = useState(false);
  const status = glassesStatus(registered, waiting);
  const hero = largeHero(height);

  useArrival(registered);

  const labels = {
    done: t("onboarding.glassesConnected"),
    busy: t("onboarding.waitingForApproval"),
    idle: t("onboarding.glassesNotConnected"),
    error: t("onboarding.glassesNotConnected"),
  };

  useActions({
    label: t(registered ? "common.continue" : "onboarding.openCompanionApp"),
    onPress: () => {
      if (registered) {
        advance();

        return;
      }

      register();
      setWaiting(true);
    },
    links: registered
      ? []
      : [
          {
            label: t("onboarding.useMockGlasses"),
            onPress: () => {
              useSettings.getState().set("glasses", { mock: true });
              advance();
            },
          },
          { label: t("common.skip"), onPress: advance },
        ],
  });

  return (
    <Frame
      large
      art={
        <View style={[styles.art, { height: hero }]}>
          {status === "busy" && <Rings size={hero * 0.6} />}

          <Float>
            <Shades width={Math.min(hero * 1.2, 300)} />
          </Float>
        </View>
      }
      title={t("onboarding.connectYourGlasses")}
      body={t("onboarding.glassesBody")}
    >
      <Status label={labels[status]} status={status} />
    </Frame>
  );
}
