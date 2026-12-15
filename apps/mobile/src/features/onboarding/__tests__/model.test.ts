import { expect, test } from "bun:test";

import {
  deriveAccessAction,
  deriveConnectAction,
  deriveEntry,
  deriveExit,
  deriveProjectReady,
  deriveStep,
  deriveSwipeCommit,
} from "../flow/model.ts";

test("entry resumes saved progress, and a finished flow reopens one clamped step", () => {
  expect(deriveEntry(3, "5", 7)).toEqual({ index: 3, repeat: false });
  expect(deriveEntry(7, "2", 7)).toEqual({ index: 2, repeat: true });
  expect(deriveEntry(7, "99", 7)).toEqual({ index: 6, repeat: true });
  expect(deriveEntry(7, "x", 7)).toEqual({ index: 0, repeat: true });
  expect(deriveEntry(7, undefined, 7)).toEqual({ index: 0, repeat: true });
});

test("the primary action leaves a revisit, finishes on the last step, else moves on", () => {
  expect(deriveExit(2, true, 7)).toBe("leave");
  expect(deriveExit(6, false, 7)).toBe("finish");
  expect(deriveExit(0, false, 7)).toBe("next");
});

test("moving between steps hops over skipped ones", () => {
  expect(deriveStep(3, 1, [])).toBe(4);
  expect(deriveStep(3, 1, [4])).toBe(5);
  expect(deriveStep(5, -1, [4])).toBe(3);
});

test("swipe back commits on distance or on a flick", () => {
  expect(deriveSwipeCommit(80, 0, 390)).toBe(false);
  expect(deriveSwipeCommit(150, 0, 390)).toBe(true);
  expect(deriveSwipeCommit(40, 900, 390)).toBe(true);
});

test("step actions", () => {
  expect(deriveConnectAction(false, "", "idle")).toBe("paste");
  expect(deriveConnectAction(false, " t3://x ", "error")).toBe("connect");
  expect(deriveConnectAction(true, "", "busy")).toBe("busy");
  expect(deriveConnectAction(true, "", "done")).toBe("continue");

  expect(deriveAccessAction(["granted", "unknown"])).toBe("allow");
  expect(deriveAccessAction(["asking", "unknown"])).toBe("busy");
  expect(deriveAccessAction(["granted", "denied"])).toBe("continue");

  expect(deriveProjectReady(false, ["id-1", "mobile-app"], "mobile-app")).toBe(true);
  expect(deriveProjectReady(false, ["id-1", "mobile-app"], "T3 Glasses")).toBe(false);
  expect(deriveProjectReady(false, [], "")).toBe(true);
  expect(deriveProjectReady(true, [], " ")).toBe(false);
});
