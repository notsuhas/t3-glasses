import { useEffect } from "react";

import { backgroundReady, keepAlive } from "../../adapters.ts";
import { t } from "../../i18n/setup.ts";
import { useSettings } from "../preferences.ts";
import { useDevice } from "./device.ts";

const ignore = () => undefined;

export function useKeepAlive() {
  const capturing = useDevice((state) => !!state.source);
  const alert = useSettings((state) => state.settings.notifications.listeningStopped);

  useEffect(() => {
    void backgroundReady(capturing).catch(ignore);
  }, [capturing]);

  useEffect(() => {
    if (!capturing || !alert) return;

    const title = t("notifications.listeningStoppedTitle");

    void keepAlive
      .arm({ title, body: t("notifications.assistantStoppedPreview"), channelName: title })
      .catch(ignore);

    return () => void keepAlive.disarm().catch(ignore);
  }, [capturing, alert]);
}
