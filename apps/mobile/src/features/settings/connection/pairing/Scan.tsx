import { CameraView, useCameraPermissions } from "expo-camera";
import { useIsFocused } from "expo-router";
import { useState } from "react";
import { Linking, StyleSheet, View } from "react-native";

import { useTranslation } from "../../../../i18n/setup.ts";
import { Button } from "../../../../ui/primitives/Button.tsx";
import { Text } from "../../../../ui/primitives/Text.tsx";
import { colors } from "../../../../ui/theme/tokens.ts";
import { PairStatus } from "../PairStatus.tsx";

interface IScan {
  enabled: boolean;
  onScan: (data: string) => void;
}

const styles = StyleSheet.create({
  preview: { height: 260, borderRadius: 16, backgroundColor: colors.panel, overflow: "hidden" },
  permission: { padding: 16, gap: 12, backgroundColor: colors.panel, borderRadius: 16 },
});

export function Scan(props: IScan) {
  const { enabled, onScan } = props;
  const { t } = useTranslation();
  const [permission, ask] = useCameraPermissions();
  const focused = useIsFocused();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);

  async function requestAccess() {
    setAsking(true);

    try {
      if (permission?.canAskAgain) await ask();
      else await Linking.openSettings();
    } catch {
      setFailed(true);
    } finally {
      setAsking(false);
    }
  }

  if (!permission?.granted)
    return (
      <View style={styles.permission}>
        <Text>{t("connection.cameraPermission")}</Text>

        <Button
          disabled={!permission || asking}
          label={t(permission?.canAskAgain ? "onboarding.allow" : "connection.cameraSettings")}
          onPress={() => void requestAccess()}
        />

        {failed && <PairStatus tone="error" message={t("connection.cameraUnavailable")} />}
      </View>
    );

  return (
    <View style={styles.preview}>
      {failed ? (
        <PairStatus tone="error" message={t("connection.cameraUnavailable")} />
      ) : focused && enabled ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={({ data }) => onScan(data)}
          onMountError={() => setFailed(true)}
        />
      ) : null}
    </View>
  );
}
