import { describe, expect, test } from "bun:test";
import type { AndroidConfig } from "expo/config-plugins";

import { parseGlassesOptions } from "../../options.ts";
import { applyGlassesManifest } from "../manifest.ts";
import { raiseMinSdk } from "../min-sdk.ts";

const OPTIONS = parseGlassesOptions({
  metaAppId: "app-id",
  clientToken: "client-token",
  appLinkScheme: "glasses-test://",
});

function manifest(schemes: string[]): AndroidConfig.Manifest.AndroidManifest {
  const filters = schemes.map((scheme) => ({ data: [{ $: { "android:scheme": scheme } }] }));

  return {
    manifest: {
      $: { "xmlns:android": "http://schemas.android.com/apk/res/android" },
      queries: [],
      application: [
        {
          $: { "android:name": ".MainApplication" },
          activity: [{ $: { "android:name": ".MainActivity" }, "intent-filter": filters }],
        },
      ],
    },
  };
}

function metaData(result: ReturnType<typeof applyGlassesManifest>) {
  const entries = result.manifest.application?.[0]?.["meta-data"] ?? [];

  return Object.fromEntries(
    entries.map((item) => [item.$["android:name"], item.$["android:value"]]),
  );
}

describe("applyGlassesManifest", () => {
  test("adds DAT meta-data and the link scheme once", () => {
    const once = applyGlassesManifest(manifest([]), OPTIONS);
    const twice = applyGlassesManifest(once, OPTIONS);
    const filters = twice.manifest.application?.[0]?.activity?.[0]?.["intent-filter"] ?? [];

    expect(metaData(twice)).toEqual({
      "com.meta.wearable.mwdat.ANALYTICS_OPT_OUT": "true",
      "com.meta.wearable.mwdat.APPLICATION_ID": "app-id",
      "com.meta.wearable.mwdat.CLIENT_TOKEN": "client-token",
    });

    expect(filters).toHaveLength(1);
    expect(filters[0]?.data?.[0]?.$["android:scheme"]).toBe("glasses-test");
  });

  test("keeps an existing filter and skips blank keys and opted-in analytics", () => {
    const result = applyGlassesManifest(manifest(["glasses-test"]), {
      appLinkScheme: "glasses-test",
      analyticsOptOut: false,
    });

    expect(result.manifest.application?.[0]?.activity?.[0]?.["intent-filter"]).toHaveLength(1);
    expect(metaData(result)).toEqual({});
  });
});

describe("raiseMinSdk", () => {
  test.each([
    [[], "29"],
    [[{ type: "property" as const, key: "android.minSdkVersion", value: "24" }], "29"],
    [[{ type: "property" as const, key: "android.minSdkVersion", value: "31" }], "31"],
  ])("raises android.minSdkVersion to at least 29 %#", (items, expected) => {
    const result = raiseMinSdk(items);
    const values = result.filter((item) => item.type === "property").map((item) => item.value);

    expect(values).toEqual([expected]);
  });
});
