import { AndroidConfig } from "expo/config-plugins";

import type { TGlassesOptions } from "../options.ts";

type TAndroidManifest = AndroidConfig.Manifest.AndroidManifest;

const META_DATA = {
  applicationId: "com.meta.wearable.mwdat.APPLICATION_ID",
  clientToken: "com.meta.wearable.mwdat.CLIENT_TOKEN",
  analyticsOptOut: "com.meta.wearable.mwdat.ANALYTICS_OPT_OUT",
} as const;

const VIEW_ACTION = "android.intent.action.VIEW";

const LINK_CATEGORIES = ["android.intent.category.DEFAULT", "android.intent.category.BROWSABLE"];

function linkFilter(scheme: string) {
  return {
    action: [{ $: { "android:name": VIEW_ACTION } }],
    category: LINK_CATEGORIES.map((name) => ({ $: { "android:name": name } })),
    data: [{ $: { "android:scheme": scheme } }],
  };
}

// Meta AI returns to the app through this scheme, so the main activity must accept it.
export function applyGlassesManifest(
  source: TAndroidManifest,
  options: TGlassesOptions,
): TAndroidManifest {
  const manifest = structuredClone(source);
  const application = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);

  if (options.metaAppId) {
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      application,
      META_DATA.applicationId,
      options.metaAppId,
    );
  }

  if (options.clientToken) {
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      application,
      META_DATA.clientToken,
      options.clientToken,
    );
  }

  if (options.analyticsOptOut) {
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      application,
      META_DATA.analyticsOptOut,
      "true",
    );
  }

  const activity = AndroidConfig.Manifest.getMainActivityOrThrow(manifest);
  const filters = activity["intent-filter"] ?? [];

  const hasScheme = filters.some((filter) =>
    (filter.data ?? []).some((data) => data.$["android:scheme"] === options.appLinkScheme),
  );

  activity["intent-filter"] = hasScheme ? filters : [...filters, linkFilter(options.appLinkScheme)];

  return manifest;
}
