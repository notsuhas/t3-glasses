import { describe, expect, test } from "bun:test";

import { applyGlassesInfoPlist } from "../info-plist.ts";
import { parseGlassesOptions } from "../options.ts";
import { withDeterministicUuids } from "../podfile.ts";

const OPTIONS = parseGlassesOptions({
  metaAppId: "app-id",
  clientToken: "client-token",
  appLinkScheme: "app-test://",
});

describe("parseGlassesOptions", () => {
  test.each([
    [undefined, "metaAppId, clientToken, appLinkScheme"],
    [{ metaAppId: "a", clientToken: " " }, "clientToken, appLinkScheme"],
  ])("rejects missing values %#", (input, missing) => {
    expect(() => parseGlassesOptions(input)).toThrow(missing);
  });

  test("strips the scheme suffix", () => {
    expect(OPTIONS.appLinkScheme).toBe("app-test");
  });
});

describe("applyGlassesInfoPlist", () => {
  test("adds DAT keys without duplicating existing entries", () => {
    const plist = applyGlassesInfoPlist(
      {
        CFBundleURLTypes: [{ CFBundleURLSchemes: ["app-test"] }],
        UIBackgroundModes: ["audio", "external-accessory"],
      },
      OPTIONS,
    );

    expect(plist).toMatchObject({
      CFBundleURLTypes: [{ CFBundleURLSchemes: ["app-test"] }],
      UIBackgroundModes: ["audio", "external-accessory", "bluetooth-peripheral"],
      LSApplicationQueriesSchemes: ["fb-viewapp"],
      UISupportedExternalAccessoryProtocols: ["com.meta.ar.wearable"],
      MWDAT: {
        AppLinkURLScheme: "app-test://",
        MetaAppID: "app-id",
        ClientToken: "client-token",
      },
    });
  });

  test("opts out of analytics only when asked", () => {
    const plist = applyGlassesInfoPlist({}, { ...OPTIONS, analyticsOptOut: true });

    expect(plist.MWDAT).toMatchObject({ Analytics: { OptOut: true } });
  });
});

describe("withDeterministicUuids", () => {
  test("inserts once after prepare_react_native_project!", () => {
    const once = withDeterministicUuids("a\nprepare_react_native_project!\nb");

    expect(withDeterministicUuids(once)).toBe(once);
    expect(once.split("\n")[2]).toContain("deterministic_uuids");
  });
});
