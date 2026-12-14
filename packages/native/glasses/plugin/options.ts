export interface IGlassesPluginOptions {
  metaAppId: string;
  clientToken: string;
  appLinkScheme: string;
  analyticsOptOut?: boolean;
}

const SCHEME_SUFFIX = /:\/\/.*$/u;

export function parseGlassesOptions(options: Partial<IGlassesPluginOptions> | undefined) {
  const metaAppId = options?.metaAppId?.trim() ?? "";
  const clientToken = options?.clientToken?.trim() ?? "";
  const appLinkScheme = options?.appLinkScheme?.trim().replace(SCHEME_SUFFIX, "") ?? "";

  const missing = Object.entries({ metaAppId, clientToken, appLinkScheme })
    .filter(([, value]) => value === "")
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`@repo/native-glasses plugin needs ${missing.join(", ")} from local config.`);
  }

  return {
    metaAppId,
    clientToken,
    appLinkScheme,
    analyticsOptOut: options?.analyticsOptOut ?? false,
  } satisfies IGlassesPluginOptions;
}
