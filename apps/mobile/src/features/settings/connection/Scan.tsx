import { CameraView, useCameraPermissions } from "expo-camera";
import { useIsFocused } from "expo-router";

import { t } from "../../../i18n/setup.ts";
import { Button } from "../../../ui/primitives/Button.tsx";

interface IScan {
  enabled: boolean;
  onScan: (data: string) => void;
}

export function Scan(props: IScan) {
  const { enabled, onScan } = props;
  const [permission, ask] = useCameraPermissions();
  const focused = useIsFocused();

  if (!permission?.granted)
    return (
      <Button
        label={t("onboarding.allow")}
        onPress={() => {
          void ask();
        }}
      />
    );

  if (!focused || !enabled) return null;

  return (
    <CameraView
      style={{ height: 260 }}
      barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      onBarcodeScanned={({ data }) => onScan(data)}
    />
  );
}
