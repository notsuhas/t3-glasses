import { expect, test } from "bun:test";

import { deriveInputSources } from "../index.ts";

type TSources = Extract<ReturnType<typeof deriveInputSources>, { kind: "request" }>["sources"];

test.each<[boolean, boolean, TSources | null]>([
  [false, false, null],
  [true, false, ["capture-button"]],
  [false, true, ["touchpad"]],
  [true, true, ["capture-button", "touchpad"]],
])("capture %s and touchpad %s", (captureButton, touchpadDoubleTap, sources) => {
  const result = deriveInputSources({ captureButton, touchpadDoubleTap });

  expect(result.kind === "request" ? result.sources : null).toEqual(sources);
});
