import { AndroidConfig } from "expo/config-plugins";

type TAndroidManifest = AndroidConfig.Manifest.AndroidManifest;

type TActivity = AndroidConfig.Manifest.ManifestActivity & {
  "meta-data"?: AndroidConfig.Manifest.ManifestMetaData[];
};

export const SHORTCUTS_RESOURCE = "native_system_shortcuts";

const SHORTCUTS_META_DATA = "android.app.shortcuts";

// Must match TriggerIntents.kt.
const TRIGGER_ACTION = "expo.modules.nativesystem.TRIGGER";

const KIND_EXTRA = "expo.modules.nativesystem.KIND";

const KINDS = ["talk", "look", "stop", "cancel"];

export function resolveActivityClass(name: string, packageName: string) {
  return name.startsWith(".") ? `${packageName}${name}` : name;
}

function shortcut(kind: string, targetPackage: string, targetClass: string) {
  return {
    $: {
      "android:shortcutId": kind,
      "android:enabled": "true",
      "android:icon": `@drawable/native_system_${kind}`,
      "android:shortcutShortLabel": `@string/native_system_${kind}`,
    },
    intent: [
      {
        $: {
          "android:action": TRIGGER_ACTION,
          "android:targetPackage": targetPackage,
          "android:targetClass": targetClass,
        },
        extra: [{ $: { "android:name": KIND_EXTRA, "android:value": kind } }],
      },
    ],
  };
}

export function shortcutsDocument(targetPackage: string, targetClass: string) {
  return {
    shortcuts: {
      $: { "xmlns:android": "http://schemas.android.com/apk/res/android" },
      shortcut: KINDS.map((kind) => shortcut(kind, targetPackage, targetClass)),
    },
  };
}

export function applyShortcutsManifest(source: TAndroidManifest): TAndroidManifest {
  const manifest = structuredClone(source);
  const activity: TActivity = AndroidConfig.Manifest.getMainActivityOrThrow(manifest);

  // Despite its name, the helper only edits the given element's meta-data list.
  AndroidConfig.Manifest.addMetaDataItemToMainApplication(
    activity,
    SHORTCUTS_META_DATA,
    `@xml/${SHORTCUTS_RESOURCE}`,
    "resource",
  );

  return manifest;
}
