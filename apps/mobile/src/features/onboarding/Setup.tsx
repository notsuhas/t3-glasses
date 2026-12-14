import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { useSharedValue } from "react-native-reanimated";

import { useSettings } from "../../state/preferences.ts";
import { useOnboardingHaptic } from "../../ui/motion/haptics.ts";
import { deriveEntry } from "./flow/model.ts";
import { createFlow, FlowContext } from "./flow/store.ts";
import { Shell } from "./Shell.tsx";
import { steps } from "./steps.ts";

export function Setup() {
  const { step } = useLocalSearchParams<{ step?: string }>();
  const axis = useSharedValue(1);
  const celebrate = useOnboardingHaptic();

  const [flow] = useState(() => {
    const entry = deriveEntry(useSettings.getState().step, step, steps.length);

    return createFlow(entry.index, entry.repeat, axis);
  });

  useEffect(() => {
    flow.bind({ celebrate });
  }, [flow, celebrate]);

  return (
    <FlowContext value={flow}>
      <Shell />
    </FlowContext>
  );
}
