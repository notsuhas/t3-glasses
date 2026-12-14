import { useNavigation, type NativeStackNavigationOptions } from "expo-router";
import { useContext, useLayoutEffect, type ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../i18n/setup.ts";
import { GlassContext } from "../glass/context.ts";
import { motion } from "../motion/tokens.ts";
import { useReduced } from "../motion/use-reduced.ts";
import { IconButton } from "../primitives/IconButton.tsx";
import { Text } from "../primitives/Text.tsx";
import { colors, layout } from "../theme/tokens.ts";
import { back } from "./actions.ts";

interface ISheet {
  title?: string;
  children: ReactNode;
}

const enter = FadeInDown.duration(motion.ENTER)
  .easing(motion.EASE_SHEET)
  .withInitialValues({ opacity: 0, translateY: 12 });

const fade = FadeIn.duration(motion.ENTER).easing(motion.EASE_OUT);

const android = Platform.select({ android: true, default: false });

const styles = StyleSheet.create({
  grabber: {
    position: "absolute",
    alignSelf: "center",
    top: 8,
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.sub,
    opacity: 0.55,
  },
  content: { paddingTop: 26, gap: 18 },
});

export function Sheet(props: ISheet) {
  const { title, children } = props;
  const { t } = useTranslation();
  const reduced = useReduced();
  const glass = useContext(GlassContext);
  const { height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();

  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      sheetAllowedDetents: "fitToContents",
      sheetGrabberVisible: true,
      sheetCornerRadius: 32,
      sheetResizeAnimationEnabled: !reduced,
      contentStyle: { backgroundColor: glass ? colors.clear : colors.paper },
    } satisfies NativeStackNavigationOptions);
  }, [navigation, glass, reduced]);

  return (
    <ScrollView
      style={{ flexGrow: 0, maxHeight: height - top - bottom - 20 }}
      contentInsetAdjustmentBehavior="never"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {android && <View style={styles.grabber} />}

      <Animated.View
        entering={reduced ? fade : enter}
        style={[layout.pad, styles.content, { paddingBottom: android ? bottom + 16 : 18 }]}
      >
        {title && (
          <View style={layout.row}>
            <Text accessibilityRole="header" kind="heading" style={layout.grow}>
              {title}
            </Text>

            <IconButton name="xmark" label={t("common.close")} onPress={back} />
          </View>
        )}

        {children}
      </Animated.View>
    </ScrollView>
  );
}
