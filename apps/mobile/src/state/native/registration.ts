import { useEffect } from "react";
import { Alert, Linking } from "react-native";

import { glasses, type IRegistrationRequest } from "@repo/native-glasses";

import { t } from "../../i18n/setup.ts";
import { useSettings } from "../preferences.ts";
import { useDevice, wearableError } from "./device.ts";

function ask({ requestId }: IRegistrationRequest) {
  function answer(accept: boolean) {
    void glasses.respondToRegistrationRequest(requestId, accept, true).catch(wearableError);
  }

  Alert.alert(t("glasses.registerRequest"), undefined, [
    { text: t("common.cancel"), style: "cancel", onPress: () => answer(false) },
    { text: t("glasses.allow"), onPress: () => answer(true) },
  ]);
}

// The startup snapshot can resolve after the first onDevices event; never let it replace newer devices.
async function configure(heard: () => boolean) {
  await glasses.configure();

  const [devices, registration, session, requests] = await Promise.all([
    glasses.getDevices(),
    glasses.getRegistrationState(),
    glasses.getSessionState(),
    glasses.getPendingRegistrationRequests(),
  ]);

  useDevice.setState(heard() ? { registration, session } : { devices, registration, session });
  requests.forEach(ask);
}

function handle(url?: string | null) {
  if (url) void glasses.handleUrl(url).catch(wearableError);
}

export function useRegistration() {
  const mock = useSettings((state) => state.settings.glasses.mock);

  useEffect(() => {
    let heard = false;

    const subscriptions = [
      Linking.addEventListener("url", (event) => handle(event.url)),
      glasses.addListener("onRegistrationRequest", ask),
      glasses.addListener("onRegistrationState", (event) =>
        useDevice.setState({ registration: event.state }),
      ),
      glasses.addListener("onDevices", (event) => {
        heard = true;
        useDevice.setState({ devices: event.devices });
      }),
      glasses.addListener("onDeviceState", (device) =>
        useDevice.setState(({ devices }) => ({
          devices: [...devices.filter((item) => item.deviceId !== device.deviceId), device],
        })),
      ),
      glasses.addListener("onSessionState", (event) =>
        useDevice.setState({ session: event.state }),
      ),
      glasses.addListener("onSessionError", wearableError),
    ];

    void Linking.getInitialURL().then(handle).catch(wearableError);
    void configure(() => heard).catch(() => useDevice.setState({ registration: "unavailable" }));

    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);

  // No disable in cleanup: a reload's stale cleanup would land after the new context paired.
  useEffect(() => {
    if (!mock) {
      void glasses.setMockEnabled(false).catch(wearableError);

      return;
    }

    let disposed = false;

    void glasses
      .setMockEnabled(true)
      .then(async () => {
        if (!disposed) await glasses.pairMockGlasses();
      })
      .catch(() => {
        if (disposed) return;

        useSettings.getState().set("glasses", { mock: false });
        wearableError();
      });

    return () => {
      disposed = true;
    };
  }, [mock]);
}
