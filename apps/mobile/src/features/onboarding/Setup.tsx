import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { useSharedValue } from "react-native-reanimated";

import { useSettings } from "../../state/preferences.ts";
import { empty } from "../../state/streams/shell.ts";
import { useT3 } from "../../state/t3/context.ts";
import { useOnboardingHaptic } from "../../ui/motion/haptics.ts";
import { deriveEntry } from "./flow/model.ts";
import { projectStep } from "./flow/screens.ts";
import { createFlow, FlowContext } from "./flow/store.ts";
import { Shell } from "./Shell.tsx";
import { steps } from "./steps.ts";

export function Setup() {
  const { step } = useLocalSearchParams<{ step?: string }>();
  const axis = useSharedValue(1);
  const celebrate = useOnboardingHaptic();
  const { shell } = useT3();
  const demo = useSettings((state) => state.demo);
  const noProjects = !demo && shell !== empty && shell.projects.length === 0;

  const [flow] = useState(() => {
    const entry = deriveEntry(useSettings.getState().step, step, steps.length);

    return createFlow(entry.index, entry.repeat, axis);
  });

  useEffect(() => {
    flow.bind({ celebrate, skipped: noProjects ? [projectStep] : [] });
  }, [flow, celebrate, noProjects]);

  return (
    <FlowContext value={flow}>
      <Shell />
    </FlowContext>
  );
}
