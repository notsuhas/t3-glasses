import { expect, test, spyOn } from "bun:test";

import { storage, secure } from "./platform.ts";

const { pair, tokenKey } = await import("../state/t3/pair.ts");
const { useSettings } = await import("../state/preferences.ts");

test("pairing replaces only the active host token and persists no credentials to MMKV", async () => {
  const response = () =>
    Response.json({
      access_token: "secret-value",
      token_type: "Bearer",
      expires_in: 3600,
      scope: "orchestration:read orchestration:operate",
    });

  const network = spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(response())
    .mockResolvedValueOnce(response());

  try {
    useSettings.getState().update({ demo: true });
    await pair("https://example.test/#token=bootstrap-value");

    const first = useSettings.getState().settings.connection.activeServerId;

    expect(useSettings.getState().demo).toBe(false);
    expect(secure.get(tokenKey(first ?? ""))).toBe("secret-value");
    await pair("https://example.test/#token=renewal");

    const { servers, activeServerId } = useSettings.getState().settings.connection;

    expect(servers).toHaveLength(1);
    expect(servers[0]?.addresses).toEqual(["https://example.test"]);
    expect(servers[0]?.scopes).toEqual(["orchestration:read", "orchestration:operate"]);
    expect(secure.has(tokenKey(first ?? ""))).toBe(false);
    expect(secure.has(tokenKey(activeServerId ?? ""))).toBe(true);
    expect(storage.size).toBeGreaterThan(0);
    expect([...storage.values()].join("")).not.toMatch(/bootstrap-value|secret-value|renewal/u);
  } finally {
    network.mockRestore();
    useSettings.getState().reset(true);
  }
});
