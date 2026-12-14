import { usePathname } from "expo-router";
import { useEffect, type ReactNode } from "react";
import { BackHandler, Keyboard, StyleSheet, useWindowDimensions } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { haptics } from "../../ui/motion/haptics.ts";
import { useReduced } from "../../ui/motion/use-reduced.ts";
import { Sidebar } from "../drawer/Sidebar.tsx";
import { SidebarContext, sidebar } from "./context.ts";
import { closeSidebar, landed, landing, progress, reducedMotion } from "./controller.ts";
import { Scrim } from "./Scrim.tsx";
import { arrived, startedOpening } from "./settle.ts";
import { shell } from "./styles.ts";
import { useSidebarPan } from "./use-pan.ts";

interface IShell {
  children: ReactNode;
}

const hiddenFrom = 0.95;

function hidden(value: boolean, modal = false) {
  "worklet";

  return {
    accessibilityElementsHidden: value,
    accessibilityViewIsModal: modal && !value,
    importantForAccessibility: value ? ("no-hide-descendants" as const) : ("auto" as const),
  };
}

function dismissKeyboard() {
  Keyboard.dismiss();
}

function onBack() {
  if (progress.get() <= 0) return false;

  closeSidebar();

  return true;
}

export function Shell(props: IShell) {
  const { children } = props;
  const reduced = useReduced();
  const pathname = usePathname();
  const atRoot = useSharedValue(pathname === "/");
  const screen = useWindowDimensions().width;
  const width = Math.round(screen * shell.ratio);
  const pan = useSidebarPan(width, screen, atRoot);

  useEffect(() => reducedMotion.set(reduced), [reduced]);

  useEffect(() => atRoot.set(pathname === "/"), [atRoot, pathname]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", onBack);

    return () => subscription.remove();
  }, []);

  useAnimatedReaction(
    () => progress.get(),
    (value, previous) => {
      if (previous === null) return;

      if (startedOpening(previous, value)) scheduleOnRN(dismissKeyboard);

      const target = landing.get();

      if (!arrived(previous, value, target)) return;

      landing.set(-1);
      haptics.drawerCommit();
      scheduleOnRN(landed, target);
    },
  );

  // zIndex changes force a shadow-tree commit so touches hit the moved views (drawer-layout does the same).
  const content = useAnimatedStyle(() => {
    const value = progress.get();
    const shift = reducedMotion.get() ? 0 : Math.max(value, 0) * width;

    return { zIndex: value > 0 ? 1 : 0, transform: [{ translateX: shift }] };
  });

  const panel = useAnimatedStyle(() => {
    const value = Math.min(Math.max(progress.get(), 0), 1);

    if (reducedMotion.get())
      return { zIndex: value > 0 ? 2 : -1, opacity: value, transform: [{ translateX: 0 }] };

    return {
      zIndex: value > 0 ? 0 : -1,
      opacity: 1,
      transform: [{ translateX: (value - 1) * width * shell.parallax }],
    };
  });

  const shade = useAnimatedStyle(() => ({
    opacity: reducedMotion.get() ? 0 : (1 - Math.min(Math.max(progress.get(), 0), 1)) * 0.6,
  }));

  const contentAccess = useAnimatedProps(() => hidden(progress.get() >= hiddenFrom));
  const panelAccess = useAnimatedProps(() => hidden(progress.get() < hiddenFrom, true));

  return (
    <SidebarContext value={sidebar}>
      <GestureDetector gesture={pan}>
        <Animated.View style={shell.root}>
          <Animated.View
            style={[shell.panel, { width }, panel]}
            animatedProps={panelAccess}
            onAccessibilityEscape={closeSidebar}
          >
            <Sidebar />

            <Animated.View
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, shell.shade, shade]}
            />
          </Animated.View>

          <Animated.View style={[shell.content, content]} animatedProps={contentAccess}>
            {children}

            <Scrim />
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </SidebarContext>
  );
}
