import { Stack } from "expo-router";

import { useReduced } from "../../src/ui/motion/use-reduced.ts";
import { colors } from "../../src/ui/theme/tokens.ts";

export const unstable_settings = { initialRouteName: "index" };

export default function SettingsLayout() {
  const reduced = useReduced();

  return (
    <Stack
      screenOptions={{
        animation: reduced ? "fade" : "default",
        contentStyle: { backgroundColor: colors.paper },
        headerShown: false,
      }}
    />
  );
}
