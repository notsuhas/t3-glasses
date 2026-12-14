import "../src/i18n/setup.ts";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { client } from "../src/state/threads.ts";
import { GlassProvider } from "../src/ui/glass/Provider.tsx";
import { useReduced } from "../src/ui/motion/use-reduced.ts";
import { Toast } from "../src/ui/navigation/Toast.tsx";
import { colors } from "../src/ui/theme/tokens.ts";

const detents = {
  picker: 0.78,
  effort: 0.85,
  busy: 0.47,
  actions: 0.42,
  approval: 0.63,
  cancel: 0.41,
  "full-access": 0.47,
};

export default function RootLayout() {
  const reduced = useReduced();

  return (
    <GestureHandlerRootView>
      <QueryClientProvider client={client}>
        <GlassProvider>
          <StatusBar style="light" />

          <Stack
            screenOptions={{
              headerShown: false,
              animation: reduced ? "fade" : "default",
              contentStyle: { backgroundColor: colors.paper },
            }}
          >
            <Stack.Screen name="setup" options={{ gestureEnabled: false }} />

            <Stack.Screen
              name="drawer"
              options={{
                presentation: "transparentModal",
                animation: reduced ? "fade" : "slide_from_left",
                contentStyle: { backgroundColor: colors.clear },
              }}
            />

            {Object.entries(detents).map(([route, height]) => (
              <Stack.Screen
                key={route}
                name={"(sheets)/" + route}
                options={{
                  presentation: "formSheet",
                  sheetGrabberVisible: true,
                  sheetAllowedDetents: [height, 1],
                }}
              />
            ))}

            <Stack.Screen
              name="(main)/voice"
              options={{ presentation: "fullScreenModal", animation: "fade" }}
            />
          </Stack>

          <Toast />
        </GlassProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
