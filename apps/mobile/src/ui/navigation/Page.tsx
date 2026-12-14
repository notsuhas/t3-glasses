import { useCallback, type ReactNode, type Ref } from "react";
import {
  I18nManager,
  type LayoutChangeEvent,
  type ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import Animated, {
  clamp,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useReduced } from "../motion/use-reduced.ts";
import { Text } from "../primitives/Text.tsx";
import { colors, layout, space } from "../theme/tokens.ts";
import { Header, headerHeight, type IHeader } from "./Header.tsx";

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
    backgroundImage: `linear-gradient(to bottom, ${colors.paper}, ${colors.chrome} 63%, ${colors.clear})`,
  },
  title: { transformOrigin: I18nManager.isRTL ? "right center" : "left center" },
});

export function Page(props: IPage) {
  const { children, footer, content, hideHeader, largeTitle, scrollRef, ...header } = props;
  const { top, bottom, left, right } = useSafeAreaInsets();
  const reduced = useReduced();
  const expanded = !hideHeader && !!header.title && (largeTitle ?? !header.detail);
  const scroll = useSharedValue(0);
  const distance = useSharedValue(headerHeight);

  const measure = useCallback(
    (event: LayoutChangeEvent) => {
      const { y, height } = event.nativeEvent.layout;

      distance.set(Math.max(1, y + height));
    },
    [distance],
  );

  const onScroll = useAnimatedScrollHandler((event) => {
    scroll.set(event.contentOffset.y);
  });

  const progress = useDerivedValue(() => clamp(scroll.get() / distance.get(), 0, 1));

  const large = useAnimatedStyle(() => ({
    opacity: 1 - clamp(progress.get() * 1.5, 0, 1),
    transform: [{ scale: reduced ? 1 : 1 - 0.08 * progress.get() }],
  }));

  const compact = useAnimatedStyle(() => ({
    opacity: clamp((progress.get() - 0.45) / 0.55, 0, 1),
    transform: [{ translateY: reduced ? 0 : 6 * (1 - progress.get()) }],
  }));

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

            {children}
          </View>
        </Animated.ScrollView>
      </View>

      {footer && <View style={{ paddingBottom: inset }}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
