import { mock } from "bun:test";

import {
  chain,
  component,
  empty,
  host,
  importedNames,
  LAYOUT_ANIMATION,
  list,
  namespace,
  stub,
} from "./stubs.ts";

const native = {
  Alert: {},
  Linking: {},
  Share: {},
  View: host,
  Text: host,
  Pressable: host,
  KeyboardAvoidingView: host,
  ScrollView: host,
  FlatList: list,
  TextInput: empty,
  Keyboard: { dismiss: () => {}, addListener: () => ({ remove: () => {} }) },
  AccessibilityInfo: {
    isReduceMotionEnabled: async () => false,
    addEventListener: () => ({ remove: () => {} }),
  },
  Dimensions: { get: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }) },
  useWindowDimensions: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
  PixelRatio: { get: () => 3, roundToNearestPixel: (value: number) => value },
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {} },
  Platform: { OS: "android", select: (options: { android: unknown }) => options.android },
};

const params = { id: "login", requestId: "req", q: "release", method: "link" };

export const storage = new Map<string, string>();

await mock.module("react-native", () => stub("react-native", native));

await mock.module("react-native-safe-area-context", () =>
  stub("react-native-safe-area-context", {
    useSafeAreaInsets: () => ({ top: 0, bottom: 0 }),
  }),
);

await mock.module("expo-router", () =>
  stub("expo-router", {
    router: {},
    useLocalSearchParams: () => params,
    useIsFocused: () => true,
    Redirect: empty,
  }),
);

await mock.module("expo-localization", () =>
  stub("expo-localization", { getLocales: () => [{ languageTag: "en" }] }),
);

await mock.module("react-native-mmkv", () =>
  stub("react-native-mmkv", {
    createMMKV: () => ({
      getString: (key: string) => storage.get(key),
      getBoolean: (key: string) => (storage.has(key) ? storage.get(key) === "true" : undefined),
      getNumber: (key: string) => (storage.has(key) ? Number(storage.get(key)) : undefined),
      contains: (key: string) => storage.has(key),
      set: (key: string, value: string | number | boolean) => storage.set(key, String(value)),
      remove: (key: string) => storage.delete(key),
      addOnValueChangedListener: () => ({ remove: () => {} }),
    }),
    useMMKVBoolean: () => [undefined, () => {}],
    useMMKVString: () => [undefined, () => {}],
    useMMKVNumber: () => [undefined, () => {}],
  }),
);

await mock.module("expo-symbols", () => stub("expo-symbols", { SymbolView: empty }));

await mock.module("expo-glass-effect", () =>
  stub("expo-glass-effect", { GlassContainer: host, GlassView: host }),
);

await mock.module("react-native-svg", () =>
  stub("react-native-svg", {
    default: empty,
    Defs: empty,
    LinearGradient: empty,
    Stop: empty,
    Path: empty,
    Rect: empty,
    Filter: empty,
    FeGaussianBlur: empty,
    SvgXml: empty,
  }),
);

await mock.module("react-native-reanimated", () =>
  stub("react-native-reanimated", {
    ...Object.fromEntries(
      importedNames("react-native-reanimated")
        .filter((name) => LAYOUT_ANIMATION.test(name))
        .map((name) => [name, chain]),
    ),
    css: { create: (styles: unknown) => styles },
    Easing: namespace({ bezier: () => () => 0 }),
    FlatList: list,
    interpolate: () => 0,
  }),
);

await mock.module("react-native-worklets", () =>
  stub("react-native-worklets", {
    scheduleOnRN: (fn: (...args: unknown[]) => void, ...args: unknown[]) => fn(...args),
  }),
);

await mock.module("react-native-gesture-handler", () => stub("react-native-gesture-handler"));

await mock.module("react-native-keyboard-controller", () =>
  stub("react-native-keyboard-controller"),
);

await mock.module("@legendapp/list", () => stub("@legendapp/list", { LegendList: list }));

await mock.module("@legendapp/list/react-native", () =>
  stub("@legendapp/list/react-native", { LegendList: list }),
);

await mock.module("@legendapp/list/reanimated", () =>
  stub("@legendapp/list/reanimated", { AnimatedLegendList: list }),
);

await mock.module("@legendapp/list/keyboard", () =>
  stub("@legendapp/list/keyboard", { KeyboardAwareLegendList: list }),
);

await mock.module("@shopify/react-native-skia", () =>
  stub("@shopify/react-native-skia", {
    Skia: namespace({ RuntimeEffect: namespace({ Make: () => namespace() }) }),
  }),
);

await mock.module("react-native-pulsar", () =>
  stub("react-native-pulsar", {
    Presets: namespace({ System: namespace() }),
    Settings: namespace(),
  }),
);

await mock.module("@expo/ui", () =>
  stub("@expo/ui", {
    Host: host,
    Switch: empty,
    Slider: empty,
    Picker: Object.assign(component("Picker"), { Item: empty }),
  }),
);

for (const source of [
  "@expo/ui/swift-ui",
  "@expo/ui/swift-ui/modifiers",
  "@expo/ui/jetpack-compose",
  "@expo/ui/jetpack-compose/modifiers",
]) {
  await mock.module(source, () => stub(source));
}

await mock.module("@expo/ui/community/segmented-control", () =>
  stub("@expo/ui/community/segmented-control", { SegmentedControl: empty }),
);

await mock.module("@expo/ui/community/menu", () =>
  stub("@expo/ui/community/menu", { MenuView: component("MenuView") }),
);

export const listeners = new Map<string, (event: unknown) => void>();

const nativeModule = namespace({
  addListener: (key: string, callback: (event: unknown) => void) => {
    listeners.set(key, callback);

    return { remove: () => listeners.delete(key) };
  },
});

await mock.module("expo", () =>
  stub("expo", {
    requireNativeModule: () => nativeModule,
    requireOptionalNativeModule: () => nativeModule,
  }),
);

await mock.module("expo/fetch", () => ({ fetch: empty }));

await mock.module("expo-file-system", () => stub("expo-file-system", { File: empty }));

await mock.module("expo-camera", () =>
  stub("expo-camera", {
    CameraView: empty,
    useCameraPermissions: () => [null, empty],
  }),
);

await mock.module("expo-clipboard", () => stub("expo-clipboard", { setStringAsync: empty }));

await mock.module("expo-crypto", () =>
  stub("expo-crypto", { randomUUID: () => crypto.randomUUID() }),
);

await mock.module("expo-speech", () =>
  stub("expo-speech", {
    getAvailableVoicesAsync: empty,
    speak: empty,
    stop: empty,
  }),
);

await mock.module("expo-notifications", () =>
  stub("expo-notifications", {
    scheduleNotificationAsync: empty,
    requestPermissionsAsync: empty,
  }),
);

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
