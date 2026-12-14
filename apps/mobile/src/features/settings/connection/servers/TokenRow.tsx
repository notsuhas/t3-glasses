import { router } from "expo-router";

import { useTranslation } from "../../../../i18n/setup.ts";
import { useSettings } from "../../../../state/preferences.ts";
import { useServer } from "../../../../state/t3/server.ts";
import { Row } from "../../layout/Row.tsx";

export function TokenRow() {
  const { t } = useTranslation();
  const shown = useSettings((state) => state.demo || !!state.settings.connection.activeServerId);
  const { expires } = useServer();

  if (!shown) return null;

  return (
    <Row
      label={t("connection.tokenPermissions")}
      icon="shield"
      detail={t("connection.expiresExpires", { expires })}
      onPress={() => router.push("/settings/token")}
    />
  );
}
