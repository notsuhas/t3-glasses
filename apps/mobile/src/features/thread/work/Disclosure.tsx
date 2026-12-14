import type { SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { Press } from "../../../ui/motion/Press.tsx";
import { motion } from "../../../ui/motion/tokens.ts";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { easeOut, resize, type TAnimatedStyle } from "../motion.ts";

interface IDisclosure {
  label: string;
  icon: SFSymbol;
  tint?: string;
  detail?: string | undefined;
  bold?: boolean;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle> | undefined;
}

const styles = StyleSheet.create({
  head: { ...layout.row, minHeight: 36, gap: 9 },
  body: { paddingTop: 8 },
});

const chevron = {
  transitionProperty: "transform",
  transitionDuration: motion.SMALL,
  transitionTimingFunction: easeOut,
} satisfies TAnimatedStyle;

const opened = { transform: [{ rotate: "90deg" }] };
const closed = { transform: [{ rotate: "0deg" }] };

const reveal = FadeIn.duration(motion.ENTER).easing(motion.EASE_OUT);
const hide = FadeOut.duration(motion.EXIT).easing(motion.EASE_OUT);

export function Disclosure(props: IDisclosure) {
  const { label, icon, tint, detail, bold, open, onToggle, children, style } = props;

  return (
    <Animated.View layout={resize} style={style}>
      <Press
        feedback="row"
        onPress={onToggle}
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        style={styles.head}
      >
        <Icon name={icon} size={18} color={tint ?? colors.sub} />

        <Text kind={bold ? "body" : "caption"} bold={!!bold} style={layout.grow}>
          {label}
        </Text>

        {detail && <Text kind="caption">{detail}</Text>}

        <Animated.View style={[chevron, open ? opened : closed]}>
          <Icon name="chevron.right" size={13} color={colors.sub} />
        </Animated.View>
      </Press>

      {open && (
        <Animated.View entering={reveal} exiting={hide} style={styles.body}>
          {children}
        </Animated.View>
      )}
    </Animated.View>
  );
}
