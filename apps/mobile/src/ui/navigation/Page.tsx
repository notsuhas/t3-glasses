import type { ReactNode, Ref } from "react";
import {
  I18nManager,
  type ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import Animated, { LayoutAnimationConfig } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "../primitives/Text.tsx";
import { colors, layout, space } from "../theme/tokens.ts";
import { Header, headerHeight, type IHeader } from "./Header.tsx";
import { useCollapsingTitle } from "./use-collapsing-title.ts";

interface IPage extends IHeader {
  children: ReactNode;
  footer?: ReactNode;
  content?: StyleProp<ViewStyle>;
  hideHeader?: boolean;
  largeTitle?: boolean;
  scrollRef?: Ref<React.ComponentRef<typeof ScrollView>>;
}

const styles = StyleSheet.create({
  canvas: { flexGrow: 1 },
  offset: { paddingTop: headerHeight },
  content: { ...layout.pad, flexGrow: 1, gap: space.xl, paddingTop: space.md },
  chrome: { zIndex: 1 },
  underHeader: { marginTop: -headerHeight },
  edge: {
    ...StyleSheet.absoluteFill,
    bottom: -space.lg,
    backgroundImage: `linear-gradient(to bottom, ${colors.paper}, ${colors.chrome} 63%, ${colors.fade})`,
  },
  title: { transformOrigin: I18nManager.isRTL ? "right center" : "left center" },
});

export function Page(props: IPage) {
  const { children, footer, content, hideHeader, largeTitle, scrollRef, ...header } = props;
  const { top, bottom, left, right } = useSafeAreaInsets();
  const expanded = !hideHeader && !!header.title && (largeTitle ?? !header.detail);
  const { measure, onScroll, large, compact } = useCollapsingTitle();

  const inset = Math.max(bottom, space.md);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={footer ? space.md - inset : 0}
      style={[layout.page, { paddingTop: top, paddingLeft: left, paddingRight: right }]}
    >
      <View style={layout.grow}>
        {!hideHeader && (
          <View style={styles.chrome}>
            <View style={styles.edge} pointerEvents="none" />
            <Header {...header} titleStyle={expanded ? compact : header.titleStyle} />
          </View>
        )}

        <Animated.ScrollView
          style={hideHeader ? undefined : styles.underHeader}
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          contentInsetAdjustmentBehavior="never"
          onScroll={expanded ? onScroll : undefined}
          scrollEventThrottle={16}
          contentContainerStyle={[styles.canvas, !hideHeader && styles.offset]}
        >
          <View
            style={[
              styles.content,
              { paddingBottom: footer ? space.xl : bottom + space.xl },
              content,
            ]}
          >
            {expanded && (
              <Animated.View
                onLayout={measure}
                style={[styles.title, large]}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <Text kind="title">{header.title}</Text>
              </Animated.View>
            )}

            {/* Content present on open stays still; only later reveals animate. */}
            <LayoutAnimationConfig skipEntering>{children}</LayoutAnimationConfig>
          </View>
        </Animated.ScrollView>
      </View>

      {footer && <View style={{ paddingBottom: inset }}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
