import { useNavigation, usePreventRemove } from "expo-router";
import { useCallback, useRef, useState, type ComponentRef } from "react";
import type { View } from "react-native";
import { interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { motion } from "../../../ui/motion/tokens.ts";
import { useReduced } from "../../../ui/motion/use-reduced.ts";
import { measureVoiceOrigin } from "../use-origin.ts";

const homeOrb = 146;

interface INavigationState {
  getState(): { routes: readonly { name: string }[] } | undefined;
}

function previousRoute(navigation: INavigationState) {
  const routes = navigation.getState()?.routes ?? [];

  return routes[routes.length - 2]?.name;
}

export function useVoiceTransition() {
  const reduced = useReduced();
  const navigation = useNavigation();
  const orbRef = useRef<ComponentRef<typeof View>>(null);
  const closing = useRef(false);
  const reachedLayout = useRef(false);
  const [canRemove, setCanRemove] = useState(false);
  const progress = useSharedValue(0);
  const delta = useSharedValue({ x: 0, y: 0, scale: 0.97 });

  usePreventRemove(!canRemove, ({ repeat }) => {
    if (closing.current) return;

    closing.current = true;

    function finish() {
      setCanRemove(true);
      repeat();
    }

    progress.set(
      withTiming(0, { duration: motion.EXIT, easing: motion.EASE_OUT }, (finished) => {
        if (finished) scheduleOnRN(finish);
      }),
    );
  });

  const placeOrb = useCallback(() => {
    const settled = () => closing.current || reachedLayout.current;

    if (settled()) return;

    const fromHome = previousRoute(navigation) === "index";

    orbRef.current?.measureInWindow((x, y, width, height) => {
      if (settled() || width <= 0) return;

      reachedLayout.current = true;

      function open() {
        if (closing.current) return;

        progress.set(withTiming(1, { duration: motion.ENTER, easing: motion.EASE_OUT }));
      }

      if (!fromHome) {
        open();

        return;
      }

      measureVoiceOrigin((origin) => {
        delta.set(
          origin
            ? {
                x: origin.x + origin.width / 2 - (x + width / 2),
                y: origin.y + origin.height / 2 - (y + height / 2),
                scale: origin.width / width,
              }
            : { x: 0, y: 0, scale: homeOrb / width },
        );

        open();
      });
    });
  }, [delta, navigation, progress]);

  const chrome = useAnimatedStyle(() => ({ opacity: progress.get() }));

  const orb = useAnimatedStyle(() => {
    const amount = progress.get();

    if (reduced) return { opacity: amount };

    const source = delta.get();

    return {
      opacity: interpolate(amount, [0, 0.24, 1], [0, 1, 1]),
      transform: [
        { translateX: (1 - amount) * source.x },
        { translateY: (1 - amount) * source.y },
        { scale: interpolate(amount, [0, 1], [source.scale, 1]) },
      ],
    };
  });

  return { chrome, orb, orbRef, placeOrb };
}
