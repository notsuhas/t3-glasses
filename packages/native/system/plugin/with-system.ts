import {
  AndroidConfig,
  type ConfigPlugin,
  withAndroidManifest,
  withFinalizedMod,
  XML,
} from "expo/config-plugins";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  applyShortcutsManifest,
  resolveActivityClass,
  SHORTCUTS_RESOURCE,
  shortcutsDocument,
} from "./android/shortcuts.ts";
import { withAppIntents } from "./ios/intents.ts";

const XML_FOLDER = ["app", "src", "main", "res", "xml"];

// Static shortcuts need the literal package and activity, so the resource is generated per app.
const withShortcuts: ConfigPlugin = (config) => {
  let targetClass = "";

  const withManifest = withAndroidManifest(config, (next) => {
    const packageName = AndroidConfig.Package.getPackage(next) ?? "";
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(next.modResults);

    targetClass = resolveActivityClass(activity.$["android:name"], packageName);
    next.modResults = applyShortcutsManifest(next.modResults);

    return next;
  });

  return withFinalizedMod(withManifest, [
    "android",
    (next) => {
      const folder = join(next.modRequest.platformProjectRoot, ...XML_FOLDER);
      const packageName = AndroidConfig.Package.getPackage(next) ?? "";

      mkdirSync(folder, { recursive: true });

      writeFileSync(
        join(folder, `${SHORTCUTS_RESOURCE}.xml`),
        XML.format(shortcutsDocument(packageName, targetClass)),
      );

      return next;
    },
  ]);
};

export const withSystem: ConfigPlugin = (config) => withShortcuts(withAppIntents(config));
