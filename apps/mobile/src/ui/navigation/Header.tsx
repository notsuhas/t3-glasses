import { router } from "expo-router";
import type { ComponentProps, ReactNode } from "react";
import { I18nManager, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { useTranslation } from "../../i18n/setup.ts";
import { Group } from "../glass/Group.tsx";
import { IconButton } from "../primitives/IconButton.tsx";
import { Text } from "../primitives/Text.tsx";
import { layout, space } from "../theme/tokens.ts";
import { back } from "./actions.ts";

export const headerHeight = 60;

const styles = StyleSheet.create({
  bar: { ...layout.row, ...layout.pad, minHeight: headerHeight, gap: space.md },
});

const chevron = I18nManager.isRTL ? "chevron.right" : "chevron.left";

export interface IHeader {
  title?: string | undefined;
  detail?: string | undefined;
  titleStyle?: ComponentProps<typeof Animated.View>["style"];
  menu?: boolean;
  end?: ReactNode;
  onBack?: (() => void) | undefined;
}

export function Header(props: IHeader) {
  const { t } = useTranslation();

  const { title, detail, titleStyle, menu, end, onBack = back } = props;

  return (
    <Group style={styles.bar}>
      {menu ? (
        <IconButton
          name="line.3.horizontal"
          label={t("common.menu")}
          onPress={() => router.push("/drawer")}
        />
      ) : (
        <IconButton name={chevron} label={t("common.back")} onPress={onBack} />
      )}

      <View
        style={layout.grow}
        accessible={!!title}
        accessibilityLabel={detail ? undefined : title}
        accessibilityRole="header"
      >
        <Animated.View style={titleStyle}>
          {title && (
            <Text kind={titleStyle || detail ? "section" : "heading"} numberOfLines={1}>
              {title}
            </Text>
          )}

          {detail && (
            <Text kind="caption" numberOfLines={1}>
              {detail}
            </Text>
          )}
        </Animated.View>
      </View>

      {end}
    </Group>
  );
}
