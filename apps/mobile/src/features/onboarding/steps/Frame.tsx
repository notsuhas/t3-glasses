import type { ReactNode } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout, space } from "../../../ui/theme/tokens.ts";
import { FOOTER_CLEARANCE, largeHero } from "../chrome/metrics.ts";

interface IFrame {
  art: ReactNode;
  title: string;
  body: string;
  large?: boolean;
  children?: ReactNode;
}

const COMPACT_HERO = 158;

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: space.sm, paddingBottom: space.xxl },
  copy: { gap: 10, paddingTop: space.lg, paddingBottom: space.xxl },
});

// Same skeleton on every step: hero slot, title, subtitle, then the step's own content.
export function Frame(props: IFrame) {
  const { art, title, body, large, children } = props;
  const { height } = useWindowDimensions();

  return (
    <KeyboardAwareScrollView
      bottomOffset={FOOTER_CLEARANCE}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      alwaysBounceVertical={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <View style={[layout.center, { height: large ? largeHero(height) : COMPACT_HERO }]}>
        {art}
      </View>

      <View style={styles.copy}>
        <Text kind="title" center accessibilityRole="header">
          {title}
        </Text>

        <Text kind="reply" center color={colors.sub}>
          {body}
        </Text>
      </View>

      {children}
    </KeyboardAwareScrollView>
  );
}
