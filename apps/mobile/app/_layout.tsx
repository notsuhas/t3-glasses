import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";

import "../src/i18n/setup.ts";
import { useMic } from "../src/state/native/mic.ts";
import { useRegistration } from "../src/state/native/registration.ts";
import { useGlassesSession } from "../src/state/native/session.ts";
import { Provider } from "../src/state/t3/Provider.tsx";
import { GlassProvider } from "../src/ui/glass/Provider.tsx";
import { useReduced } from "../src/ui/motion/use-reduced.ts";
import { SHEET_DETENTS } from "../src/ui/navigation/sheets.ts";
import { Toast } from "../src/ui/navigation/Toast.tsx";
import { colors } from "../src/ui/theme/tokens.ts";

export default function RootLayout() {
  const reduced = useReduced();

  useRegistration();
  useGlassesSession();
  useMic();

  return (
    <GestureHandlerRootView>
      <KeyboardProvider>
        <Provider>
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

              {Object.entries(SHEET_DETENTS).map(([route, height]) => (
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
        </Provider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
