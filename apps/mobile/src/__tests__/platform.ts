import { mock } from "bun:test";
import type { ReactNode } from "react";

function host(props: { children?: ReactNode }) {
  return props.children;
}

function empty() {
  return null;
}

const native = {
  Alert: {},
  Linking: {},
  Share: {},
  View: host,
  Text: host,
  Pressable: host,
  KeyboardAvoidingView: host,
  ScrollView: host,
  TextInput: empty,
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {} },
  Platform: { OS: "android", select: (options: { android: unknown }) => options.android },
};

const params = { id: "login", requestId: "req", q: "release", method: "link" };

export const storage = new Map<string, string>();

await mock.module("react-native", () => native);

await mock.module("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0 }),
}));

await mock.module("expo-router", () => ({
  router: {},
  useLocalSearchParams: () => params,
  useIsFocused: () => true,
  Redirect: empty,
}));

await mock.module("expo-localization", () => ({ getLocales: () => [{ languageTag: "en" }] }));

await mock.module("react-native-mmkv", () => ({
  createMMKV: () => ({
    getString: (key: string) => storage.get(key),
    set: (key: string, value: string) => storage.set(key, value),
    remove: (key: string) => storage.delete(key),
  }),
}));

await mock.module("expo-symbols", () => ({ SymbolView: empty }));

await mock.module("expo-glass-effect", () => ({ GlassContainer: host, GlassView: host }));

await mock.module("react-native-svg", () => ({
  default: empty,
  Defs: empty,
  LinearGradient: empty,
  Stop: empty,
  Path: empty,
  Rect: empty,
  Filter: empty,
  FeGaussianBlur: empty,
  SvgXml: empty,
}));

await mock.module("react-native-reanimated", () => ({
  default: { View: host, createAnimatedComponent: () => host },
  Easing: { bezier: empty },
  useAnimatedStyle: empty,
  useSharedValue: empty,
  withTiming: empty,
}));

await mock.module("@expo/ui", () => ({
  Host: host,
  Switch: empty,
  Slider: empty,
  Picker: Object.assign(host, { Item: empty }),
}));

await mock.module("@expo/ui/community/segmented-control", () => ({ SegmentedControl: empty }));

export const listeners = new Map<string, (event: unknown) => void>();

await mock.module("expo", () => ({
  requireNativeModule: () => ({
    addListener: (key: string, callback: (event: unknown) => void) => {
      listeners.set(key, callback);

      return { remove: () => listeners.delete(key) };
    },
  }),
}));

await mock.module("expo-file-system", () => ({ File: empty }));

await mock.module("expo-camera", () => ({
  CameraView: empty,
  useCameraPermissions: () => [null, empty],
}));

await mock.module("expo-clipboard", () => ({ setStringAsync: empty }));

await mock.module("expo-crypto", () => ({ randomUUID: () => crypto.randomUUID() }));

await mock.module("expo-speech", () => ({
  getAvailableVoicesAsync: empty,
  speak: empty,
  stop: empty,
}));

await mock.module("expo-notifications", () => ({
  scheduleNotificationAsync: empty,
  requestPermissionsAsync: empty,
}));

export const secure = new Map<string, string>();

await mock.module("expo-secure-store", () => ({
  setItemAsync: async (key: string, value: string) => {
    secure.set(key, value);
  },
  deleteItemAsync: async (key: string) => {
    secure.delete(key);
  },
  getItemAsync: async (key: string) => secure.get(key),
}));
