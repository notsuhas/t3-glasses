import { describe, expect, test } from "bun:test";
import type { AndroidConfig } from "expo/config-plugins";

import {
  applyShortcutsManifest,
  resolveActivityClass,
  shortcutsDocument,
} from "../android/shortcuts.ts";

function manifest(): AndroidConfig.Manifest.AndroidManifest {
  return {
    manifest: {
      $: { "xmlns:android": "http://schemas.android.com/apk/res/android" },
      queries: [],
      application: [
        {
          $: { "android:name": ".MainApplication" },
          activity: [
            {
              $: { "android:name": ".MainActivity" },
              "intent-filter": [
                {
                  action: [{ $: { "android:name": "android.intent.action.MAIN" } }],
                  category: [{ $: { "android:name": "android.intent.category.LAUNCHER" } }],
                },
              ],
            },
          ],
        },
      ],
    },
  };
}

describe("resolveActivityClass", () => {
  test.each([
    [".MainActivity", "com.example.app.MainActivity"],
    ["com.other.Main", "com.other.Main"],
  ])("%s resolves to %s", (name, expected) => {
    expect(resolveActivityClass(name, "com.example.app")).toBe(expected);
  });
});

describe("applyShortcutsManifest", () => {
  test("adds the shortcuts meta-data to the main activity once", () => {
    const twice = applyShortcutsManifest(applyShortcutsManifest(manifest()));
    const activity = twice.manifest.application?.[0]?.activity?.[0];

    expect(activity && "meta-data" in activity ? activity["meta-data"] : undefined).toEqual([
      {
        $: {
          "android:name": "android.app.shortcuts",
          "android:resource": "@xml/native_system_shortcuts",
        },
      },
    ]);
  });
});

describe("shortcutsDocument", () => {
  test("targets the app's activity with one shortcut per trigger", () => {
    const { shortcuts } = shortcutsDocument("com.example.app", "com.example.app.MainActivity");

    expect(shortcuts.shortcut.map((item) => item.$["android:shortcutId"])).toEqual([
      "talk",
      "look",
      "stop",
      "cancel",
    ]);

    expect(shortcuts.shortcut[0]?.intent[0]).toEqual({
      $: {
        "android:action": "expo.modules.nativesystem.TRIGGER",
        "android:targetPackage": "com.example.app",
        "android:targetClass": "com.example.app.MainActivity",
      },
      extra: [{ $: { "android:name": "expo.modules.nativesystem.KIND", "android:value": "talk" } }],
    });
  });
});
