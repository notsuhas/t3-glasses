import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";

import "../src/i18n/setup.ts";
import "../src/features/settings/controls/haptic-preference.ts";
import { Shell } from "../src/features/shell/Shell.tsx";
import { useKeepAlive } from "../src/state/native/keep-alive.ts";
import { useMic } from "../src/state/native/mic.ts";
import { useRegistration } from "../src/state/native/registration.ts";
import { useGlassesSession } from "../src/state/native/session.ts";
import { useTriggers } from "../src/state/native/triggers.ts";
import { Provider } from "../src/state/t3/Provider.tsx";
import { GlassProvider } from "../src/ui/glass/Provider.tsx";
import { useReduced } from "../src/ui/motion/use-reduced.ts";
import { SHEET_ROUTES } from "../src/ui/navigation/sheets.ts";
import { Toast } from "../src/ui/navigation/Toast.tsx";
import { colors } from "../src/ui/theme/tokens.ts";

export default function RootLayout() {
  const reduced = useReduced();

  useRegistration();
  useGlassesSession();
  useMic();
  useTriggers();
  useKeepAlive();

  return (
    <GestureHandlerRootView>
      <KeyboardProvider>
        <Provider>
          <GlassProvider>
            <StatusBar style="light" />

            <Shell>
              <Stack
                screenOptions={{
                  headerShown: false,
                  animation: reduced ? "fade" : "default",
                  contentStyle: { backgroundColor: colors.paper },
                }}
              >
                <Stack.Screen name="index" options={{ animation: "fade" }} />

                <Stack.Screen name="setup" options={{ gestureEnabled: false, animation: "fade" }} />

                {SHEET_ROUTES.map((route) => (
                  <Stack.Screen
                    key={route}
                    name={"(sheets)/" + route}
                    options={{
                      presentation: "formSheet",
                      sheetGrabberVisible: true,
                      sheetAllowedDetents: "fitToContents",
                      sheetCornerRadius: 32,
                    }}
                  />
                ))}

                <Stack.Screen
                  name="(main)/voice"
                  options={{
                    presentation: "transparentModal",
                    animation: "none",
                    gestureEnabled: false,
                    contentStyle: { backgroundColor: colors.clear },
                  }}
                />
              </Stack>
            </Shell>

            <Toast />
          </GlassProvider>
        </Provider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
