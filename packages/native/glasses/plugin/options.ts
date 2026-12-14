export interface IGlassesPluginOptions {
  appLinkScheme: string;
  metaAppId?: string;
  clientToken?: string;
  analyticsOptOut?: boolean;
}

export type TGlassesOptions = Required<
  Pick<IGlassesPluginOptions, "appLinkScheme" | "analyticsOptOut">
> &
  Pick<IGlassesPluginOptions, "metaAppId" | "clientToken">;

const SCHEME_SUFFIX = /:\/\/.*$/u;

// Developer Mode runs without Meta keys; only the return scheme is required.
export function parseGlassesOptions(
  options: Partial<IGlassesPluginOptions> | undefined,
): TGlassesOptions {
  const appLinkScheme = options?.appLinkScheme?.trim().replace(SCHEME_SUFFIX, "") ?? "";

  if (appLinkScheme === "") {
    throw new Error("@repo/native-glasses plugin needs appLinkScheme from local config.");
  }

  const metaAppId = options?.metaAppId?.trim();
  const clientToken = options?.clientToken?.trim();

  return {
    appLinkScheme,
    analyticsOptOut: options?.analyticsOptOut ?? true,
    ...(metaAppId ? { metaAppId } : {}),
    ...(clientToken ? { clientToken } : {}),
  };
}
