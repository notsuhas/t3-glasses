import type { InfoPlist } from "expo/config-plugins";

import type { IGlassesPluginOptions } from "./options.ts";

const META_AI_QUERY_SCHEME = "fb-viewapp";

const WEARABLE_ACCESSORY_PROTOCOL = "com.meta.ar.wearable";

const BACKGROUND_MODES = ["bluetooth-peripheral", "external-accessory"];

function union(existing: unknown, additions: readonly string[]) {
  const list = Array.isArray(existing)
    ? existing.filter((item): item is string => typeof item === "string")
    : [];

  return [...list, ...additions.filter((item) => !list.includes(item))];
}

function datConfig(options: Required<IGlassesPluginOptions>) {
  const config = {
    AppLinkURLScheme: `${options.appLinkScheme}://`,
    MetaAppID: options.metaAppId,
    ClientToken: options.clientToken,
    TeamID: "$(DEVELOPMENT_TEAM)",
  };

  return options.analyticsOptOut ? { ...config, Analytics: { OptOut: true } } : config;
}

export function applyGlassesInfoPlist(
  plist: InfoPlist,
  options: Required<IGlassesPluginOptions>,
): InfoPlist {
  const urlTypes = plist.CFBundleURLTypes ?? [];

  const hasScheme = urlTypes.some((type) =>
    type.CFBundleURLSchemes.includes(options.appLinkScheme),
  );

  return {
    ...plist,
    CFBundleURLTypes: hasScheme
      ? urlTypes
      : [...urlTypes, { CFBundleURLSchemes: [options.appLinkScheme] }],
    LSApplicationQueriesSchemes: union(plist["LSApplicationQueriesSchemes"], [
      META_AI_QUERY_SCHEME,
    ]),
    UISupportedExternalAccessoryProtocols: union(plist["UISupportedExternalAccessoryProtocols"], [
      WEARABLE_ACCESSORY_PROTOCOL,
    ]),
    UIBackgroundModes: union(plist["UIBackgroundModes"], BACKGROUND_MODES),
    MWDAT: datConfig(options),
  };
}
