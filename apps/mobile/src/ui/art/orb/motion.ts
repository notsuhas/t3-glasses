// Springs, envelope and phase integration adapted from lalia's engine (MIT, github.com/mbenhard/lalia).
import { MOTION_KEYS, ORB_TARGETS, deriveDetail, type TMotion, type TOrbState } from "./state.ts";

export interface IOrbSim {
  motion: TMotion;
  velocity: TMotion;
  envelope: number;
  average: number;
  onset: number;
  level: number;
  phase: number;
  spin: number;
  time: number;
}

interface IOrbStep {
  state: TOrbState;
  raw: number;
  dt: number;
  calm: boolean;
}

const STIFFNESS = 28;
const DAMPING = 9;
const MAX_STEP = 1 / 120;
const GATE_IN = 25;
const GATE_OUT = 8;
const ATTACK = 0.05;
const RELEASE = 0.22;
const ONSET_DECAY = 0.25;
const ONSET_RATE = 3;
const CALM_PACE = 0.2;
const FLOOR_DB = -50;
const CEILING_DB = -18;
const TAU = Math.PI * 2;

const REST: TMotion = { scale: 0, speed: 0, turbulence: 0, swirl: 0, glow: 0, energy: 0, voice: 0 };

function clamp01(value: number) {
  "worklet";

  return value > 0 ? Math.min(value, 1) : 0;
}

function damp(current: number, target: number, rate: number, dt: number) {
  "worklet";

  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

export function createOrbSim(state: TOrbState): IOrbSim {
  return {
    motion: { ...ORB_TARGETS[state] },
    velocity: { ...REST },
    envelope: 0,
    average: 0,
    onset: 0,
    level: 0,
    phase: 0,
    spin: 0,
    time: 0,
  };
}

export function deriveMicLevel(rms: number) {
  if (!(rms > 0)) return 0;

  return clamp01((20 * Math.log10(rms) - FLOOR_DB) / (CEILING_DB - FLOOR_DB));
}

// Stand-in for playback level until native-audio reports one: syllables at ~3.7 Hz inside phrases.
export function speechEnvelope(time: number) {
  "worklet";

  const syllable = 0.5 + 0.5 * Math.sin(time * 23.2 + 1.3 * Math.sin(time * 2.3));
  const phrase = clamp01((Math.sin(time * 3.8 + 2 * Math.sin(time * 0.8)) + 0.4) * 1.4);

  return clamp01(0.12 + 0.75 * syllable ** 1.5 * phrase);
}

export function stepOrb(sim: IOrbSim, step: IOrbStep): IOrbSim {
  "worklet";

  const { state, raw, dt, calm } = step;
  const target = ORB_TARGETS[state];
  const motion = { ...sim.motion };
  const velocity = { ...sim.velocity };

  for (const key of MOTION_KEYS) {
    if (key === "voice") {
      const rate = target.voice > motion.voice ? GATE_IN : GATE_OUT;

      motion.voice = damp(motion.voice, target.voice, rate, dt);

      continue;
    }

    for (let left = dt; left > 0; left -= MAX_STEP) {
      const h = Math.min(left, MAX_STEP);

      velocity[key] += (STIFFNESS * (target[key] - motion[key]) - DAMPING * velocity[key]) * h;
      motion[key] += velocity[key] * h;
    }
  }

  const sample = clamp01(raw);
  const tau = sample > sim.envelope ? ATTACK : RELEASE;
  const envelope = sim.envelope + (sample - sim.envelope) * (1 - Math.exp(-dt / tau));
  const level = clamp01(envelope * motion.voice);
  const attack = clamp01((level - sim.average - 0.06) * 5);
  const pace = calm ? CALM_PACE : 1;

  return {
    motion,
    velocity,
    envelope,
    level,
    average: damp(sim.average, level, ONSET_RATE, dt),
    onset: Math.max(sim.onset * Math.exp(-dt / ONSET_DECAY), attack),
    phase: sim.phase + motion.speed * (1 + 0.6 * level) * dt * pace,
    spin: (sim.spin + motion.swirl * dt * pace) % TAU,
    time: sim.time + dt,
  };
}

export function orbUniforms(sim: IOrbSim, size: number, ratio: number, calm: boolean) {
  "worklet";

  const { scale, turbulence, swirl, glow, energy } = sim.motion;

  return {
    uRes: [size, size],
    uPx: 2 / (size * ratio),
    uPhase: sim.phase,
    uSpin: sim.spin,
    uScale: scale,
    uTurbulence: turbulence,
    uSwirl: swirl,
    uGlow: glow,
    uEnergy: energy,
    uLevel: sim.level,
    uOnset: sim.onset,
    uDetail: deriveDetail(size),
    uCalm: calm ? 1 : 0,
  };
}
