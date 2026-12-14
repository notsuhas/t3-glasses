import { BRAND } from "@repo/core/brand";
import type { ExpoConfig } from "expo/config";

import english from "./locales/en.json" with { type: "json" };
import { readLocalConfig } from "./config/local.ts";

const local = readLocalConfig();

function localize(strings: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(strings).map(([key, template]) => [
      key,
      template.replaceAll("{{appName}}", BRAND.name),
    ]),
  );
}

const en = { ios: localize(english.ios), android: localize(english.android) };

const config: ExpoConfig = {
  name: BRAND.name,
  locales: { en },
  android: { package: local.androidPackage ?? local.bundleIdentifier, userInterfaceStyle: "dark" },
  slug: BRAND.slug,
  scheme: local.appLinkScheme,
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  ios: {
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
    ["expo-localization", { supportedLocales: ["en"] }],
    "expo-secure-store",
    "expo-splash-screen",
    "expo-status-bar",
    "expo-font",
    "expo-image",
    ["expo-build-properties", { ios: { deploymentTarget: "26.0" } }],
  ],
  experiments: { typedRoutes: true },
};

export default config;
