import { usePanGesture } from "react-native-gesture-handler";
import {
  cancelAnimation,
  useDerivedValue,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { animateSidebar, dropPending, landing, progress } from "./controller.ts";
import { follow, settleTarget, swipe } from "./settle.ts";

export function useSidebarPan(width: number, screen: number, atRoot: SharedValue<boolean>) {
  const start = useSharedValue(0);
  const origin = useSharedValue(0);
  const dragging = useSharedValue(false);
  const enabled = useDerivedValue(() => atRoot.get() || dragging.get() || progress.get() > 0);
  const reach = useDerivedValue(() => (progress.get() > 0 ? screen : swipe.edge));

  return usePanGesture({
    enabled,
    hitSlop: { left: 0, width: reach },
    activeOffsetX: [-swipe.minOffset, swipe.minOffset],
    failOffsetY: [-swipe.minOffset, swipe.minOffset],
    onActivate: (event) => {
      "worklet";

      cancelAnimation(progress);
      landing.set(-1);
      dragging.set(true);
      start.set(progress.get());
      origin.set(event.translationX);
    },
    onUpdate: (event) => {
      "worklet";

      progress.set(follow(start.get() + (event.translationX - origin.get()) / width));
    },
    onDeactivate: (event) => {
      "worklet";

      const moved = event.translationX - origin.get();

      animateSidebar(settleTarget(moved, event.velocityX, progress.get()), event.velocityX / width);
      scheduleOnRN(dropPending);
    },
    onFinalize: () => {
      "worklet";

      dragging.set(false);
    },
  });
}
