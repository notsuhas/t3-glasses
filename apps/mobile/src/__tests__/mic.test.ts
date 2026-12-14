import { expect, test } from "bun:test";

import { listeners } from "./platform.ts";

const { monitor } = await import("../state/native/mic.ts");
const { useDevice } = await import("../state/native/device.ts");

test("the HFP check starts again on route changes and only falls back for sustained glasses silence", () => {
  const dispose = monitor();
  const sample = listeners.get("onCaptureLevel");

  try {
    sample?.({ source: "glasses", rms: 0.1 });

    for (let i = 0; i < 100; i++) sample?.({ source: "glasses", rms: 0 });

    expect(useDevice.getState().silent).toBe(false);

    listeners.get("onRouteChange")?.({});

    for (let i = 0; i < 100; i++) sample?.({ source: "phone", rms: 0 });

    expect(useDevice.getState().silent).toBe(false);

    for (let i = 0; i < 100; i++) sample?.({ source: "glasses", rms: 0 });

    expect(useDevice.getState().silent).toBe(true);
  } finally {
    dispose();
    useDevice.setState({ silent: false });
  }
});
