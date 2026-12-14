import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../i18n/setup.ts";
import { IconButton } from "../primitives/IconButton.tsx";
import { Text } from "../primitives/Text.tsx";
import { layout } from "../theme/tokens.ts";
import { back } from "./actions.ts";

interface ISheet {
  title?: string;
  children: ReactNode;
}

export function Sheet(props: ISheet) {
  const { title, children } = props;
  const { t } = useTranslation();

  const { bottom } = useSafeAreaInsets();

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={[layout.pad, { paddingTop: 28, paddingBottom: bottom + 12, gap: 18 }]}
    >
      {title && (
        <View style={layout.row}>
          <Text kind="heading" style={layout.grow}>
            {title}
          </Text>

          <IconButton name="xmark" label={t("common.close")} onPress={back} />
        </View>
      )}

      {children}
    </ScrollView>
  );
}
