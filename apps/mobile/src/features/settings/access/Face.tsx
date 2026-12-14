import {
  authenticateAsync,
  AuthenticationType,
  supportedAuthenticationTypesAsync,
} from "expo-local-authentication";
import { useState } from "react";
import { View, Platform } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useAgent, useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Sheet } from "../../../ui/navigation/Sheet.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

export function Face() {
  const { t } = useTranslation();

  const { provider } = useAgent();
  const host = useSettings((state) => state.host);
  const setAccess = useSession((state) => state.setAccess);
  const [error, setError] = useState("");

  async function confirm() {
    try {
      const types = await supportedAuthenticationTypesAsync();

      if (Platform.OS === "ios" && !types.includes(AuthenticationType.FACIAL_RECOGNITION)) {
        setError(
          t(
            Platform.OS === "ios"
              ? "access.faceIDIsntAvailableOnThisDevice"
              : "access.faceIDIsntAvailableOnThisDeviceAndroid",
          ),
        );

        return;
      }

      const result = await authenticateAsync({
        promptMessage: t("access.allowFullAccessForProvider", { provider }),
        disableDeviceFallback: true,
        biometricsSecurityLevel: "strong",
      });

      if (!result.success) {
        setError(
          t(
            Platform.OS === "ios"
              ? "access.faceIDDidntConfirmFullAccessIs"
              : "access.faceIDDidntConfirmFullAccessIsAndroid",
          ),
        );

        return;
      }

      setAccess(provider);

      back();
    } catch {
      setError(
        t(
          Platform.OS === "ios"
            ? "access.couldntStartFaceIDFullAccessIs"
            : "access.couldntStartFaceIDFullAccessIsAndroid",
        ),
      );
    }
  }

  return (
    <Sheet>
      <View style={layout.center}>
        <Icon name="faceid" size={54} color={colors.red} />
      </View>

      <Text kind="heading" center>
        {t("access.allowFullAccess")}
      </Text>

      <Text
        color={colors.red}
        style={{ padding: 16, borderRadius: 19, backgroundColor: colors.rose }}
      >
        {t("access.providerCouldDeleteFilesRunCommandsAnd", { provider, host })}
      </Text>

      <Text center kind="caption">
        {error ||
          t(
            Platform.OS === "ios"
              ? "access.confirmWithFaceIDToTurnOn"
              : "access.confirmWithFaceIDToTurnOnAndroid",
          )}
      </Text>

      <Button
        tone="danger"
        icon="faceid"
        label={t(
          Platform.OS === "ios" ? "access.continueWithFaceID" : "access.continueWithFaceIDAndroid",
        )}
        onPress={() => {
          void confirm();
        }}
      />

      <Button tone="soft" label={t("access.keepCurrentMode")} onPress={back} />
    </Sheet>
  );
}
