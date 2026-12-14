import type { ExpoConfig } from "expo/config";

import { BRAND } from "@repo/core/brand";
import withGlasses from "@repo/native-glasses/app.plugin.ts";
import withSystem from "@repo/native-system/app.plugin.ts";

import { nativeColor } from "./config/color.ts";
import { readLocalConfig } from "./config/local.ts";
import { withOnnxruntime } from "./config/onnxruntime.ts";
import english from "./locales/en.json" with { type: "json" };

const local = readLocalConfig();

function localize(strings: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(strings).map(([key, template]) => [
      key,
      template.replaceAll("{{appName}}", BRAND.name),
    ]),
  );
}

const PAPER = nativeColor("rgba(14,15,18,1)");

const en = { ios: localize(english.ios), android: localize(english.android) };

const config: ExpoConfig = {
  name: BRAND.name,
  locales: { en },
  android: {
    package: local.androidPackage ?? local.bundleIdentifier,
    userInterfaceStyle: "dark",
    adaptiveIcon: { foregroundImage: "./assets/icon-dark.png", backgroundColor: PAPER },
  },
  slug: BRAND.slug,
  scheme: local.appLinkScheme,
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  icon: "./assets/icon.png",
  ios: {
    icon: {
      light: "./assets/icon.png",
      dark: "./assets/icon-dark.png",
      tinted: "./assets/icon-tinted.png",
    },
    bundleIdentifier: local.bundleIdentifier,
    ...(local.appleTeamId ? { appleTeamId: local.appleTeamId } : {}),
    supportsTablet: false,
    infoPlist: {
      CADisableMinimumFrameDurationOnPhone: true,
      UIBackgroundModes: ["audio", "bluetooth-central", "external-accessory"],
      ...en.ios,
    },
  },
  plugins: [
    "expo-router",
    "expo-dev-client",
    "expo-system-ui",
    [
      "expo-camera",
      { cameraPermission: en.ios.NSCameraUsageDescription, recordAudioAndroid: false },
    ],
    ["expo-localization", { supportedLocales: ["en"] }],
    ["expo-secure-store", { faceIDPermission: false }],
    [
      "expo-splash-screen",
      {
        image: "./assets/splash.png",
        imageWidth: 180,
        resizeMode: "contain",
        backgroundColor: PAPER,
      },
    ],
    "expo-status-bar",
    "expo-font",
    "expo-image",
    ["expo-notifications", { enableRemoteNotifications: false }],
    [
      "expo-build-properties",
      { ios: { deploymentTarget: "26.0" }, android: { minSdkVersion: 29 } },
    ],
  ],
  experiments: { typedRoutes: true },
};

export default withOnnxruntime(
  withSystem(
    withGlasses(config, {
      metaAppId: local.metaAppId,
      clientToken: local.metaClientToken,
      appLinkScheme: local.appLinkScheme,
    }),
  ),
);
