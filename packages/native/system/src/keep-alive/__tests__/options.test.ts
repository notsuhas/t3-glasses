import { describe, expect, test } from "bun:test";

import { planKeepAlive } from "../options.ts";

const TEXT = {
  title: "{{appName}} stopped",
  body: "Tap to restart {{appName}}.",
  channelName: "Status",
};

describe("planKeepAlive", () => {
  test.each([
    [undefined, 120, 60],
    [10, 60, 30],
    [301.4, 301, 150],
    [99_999, 3600, 1800],
  ])("delay %p becomes %p, refreshed every %p", (delaySeconds, delay, refresh) => {
    const plan = planKeepAlive(
      delaySeconds === undefined ? TEXT : { ...TEXT, delaySeconds },
      "App",
    );

    expect(plan).toMatchObject({ delaySeconds: delay, refreshSeconds: refresh });
  });

  test("fills the app name everywhere", () => {
    expect(planKeepAlive(TEXT, "App")).toMatchObject({
      title: "App stopped",
      body: "Tap to restart App.",
    });
  });

  test.each(["title", "body", "channelName"])("rejects an empty %s", (field) => {
    expect(() => planKeepAlive({ ...TEXT, [field]: " " }, "App")).toThrow(field);
  });
});
