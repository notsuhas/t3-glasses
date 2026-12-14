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
  test.each([undefined, { appLinkScheme: " " }])("requires appLinkScheme %#", (input) => {
    expect(() => parseGlassesOptions(input)).toThrow("appLinkScheme");
  });

  test("drops blank Meta keys for Developer Mode", () => {
    expect(parseGlassesOptions({ appLinkScheme: "app", metaAppId: " " })).toEqual({
      appLinkScheme: "app",
      analyticsOptOut: true,
    });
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

  test("opts out of analytics unless asked", () => {
    const optedIn = applyGlassesInfoPlist({}, { ...OPTIONS, analyticsOptOut: false });

    expect(applyGlassesInfoPlist({}, OPTIONS).MWDAT).toMatchObject({ Analytics: { OptOut: true } });
    expect(optedIn.MWDAT).not.toHaveProperty("Analytics");
  });
});

describe("withDeterministicUuids", () => {
  test("inserts once after prepare_react_native_project!", () => {
    const once = withDeterministicUuids("a\nprepare_react_native_project!\nb");

    expect(withDeterministicUuids(once)).toBe(once);
    expect(once.split("\n")[2]).toContain("deterministic_uuids");
  });
});
