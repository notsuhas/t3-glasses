import { describe, expect, it } from "bun:test";

import { createOrbSim, deriveMicLevel, stepOrb, type IOrbSim } from "../motion.ts";
import { ORB_TARGETS, deriveOrbState, type TOrbState } from "../state.ts";

const FRAME = 1 / 120;

function run(sim: IOrbSim, state: TOrbState, seconds: number, raw = 0) {
  let next = sim;

  for (let t = 0; t < seconds; t += FRAME)
    next = stepOrb(next, { state, raw, dt: FRAME, calm: false });

  return next;
}

describe("orb", () => {
  it.each([
    [{}, "idle"],
    [{ wave: true }, "listening"],
    [{ thinking: true }, "thinking"],
    [{ wave: true, thinking: true }, "thinking"],
    [{ state: "speaking", wave: true }, "speaking"],
  ] as const)("%j → %s", (props, expected) => {
    expect(deriveOrbState(props)).toBe(expected);
  });

  it("glides between states instead of snapping, then settles", () => {
    const idle = createOrbSim("idle");
    const first = stepOrb(idle, { state: "thinking", raw: 0, dt: FRAME, calm: false });
    const settled = run(idle, "thinking", 2);

    expect(first.motion.swirl).toBeGreaterThan(idle.motion.swirl);
    expect(first.motion.swirl).toBeLessThan(0.05 * ORB_TARGETS.thinking.swirl + idle.motion.swirl);
    expect(settled.motion.swirl).toBeCloseTo(ORB_TARGETS.thinking.swirl, 2);
  });

  it("follows the level only while listening or speaking, rising faster than it falls", () => {
    const idle = run(createOrbSim("idle"), "idle", 1, 1);
    const loud = run(createOrbSim("listening"), "listening", 0.1, 1);
    const quiet = run(loud, "listening", 0.1, 0);

    expect(idle.level).toBe(0);
    expect(loud.level).toBeGreaterThan(0.8);
    expect(quiet.level).toBeGreaterThan(1 - loud.level);
  });

  it.each([
    [0, 0],
    [0.002, 0],
    [0.02, 0.5],
    [0.2, 1],
  ])("mic rms %d → level %d", (rms, level) => {
    expect(deriveMicLevel(rms)).toBeCloseTo(level, 1);
  });
});
