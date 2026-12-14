import { Image } from "expo-image";
import { View } from "react-native";
import Animated from "react-native-reanimated";

import { useTranslation } from "../../../i18n/setup.ts";
import { Look } from "../../../ui/art/Look.tsx";
import { IconButton } from "../../../ui/primitives/IconButton.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import type { useLook } from "./use-look.ts";

interface ILookPreview {
  look: NonNullable<ReturnType<typeof useLook>["look"]>;
  clear: () => void;
}

export function LookPreview(props: ILookPreview) {
  const { look, clear } = props;
  const { t } = useTranslation();

  return (
    <Animated.View style={[layout.field, layout.row, { alignSelf: "center", paddingVertical: 4 }]}>
      {(look.kind === "photo" || look.kind === "demo") && (
        <View style={{ height: 40, width: 52, borderRadius: 10, overflow: "hidden" }}>
          {look.kind === "photo" ? (
            <Image
              source={{ uri: look.uri }}
              style={{ flex: 1 }}
              accessibilityLabel={t("voice.lookReady")}
            />
          ) : (
            <Look />
          )}
        </View>
      )}

      <Text
        kind="caption"
        accessibilityLiveRegion="polite"
        color={look.kind === "failed" ? colors.red : colors.ink}
      >
        {t(
          look.kind === "busy"
            ? "voice.takingLook"
            : look.kind === "failed"
              ? "voice.lookFailed"
              : "voice.lookReady",
        )}
      </Text>

      <IconButton plain name="xmark" label={t("voice.dismissLook")} onPress={clear} />
    </Animated.View>
  );
}
