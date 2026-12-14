export type TOrbState = "idle" | "listening" | "thinking" | "speaking";

type TMotionKey = "scale" | "speed" | "turbulence" | "swirl" | "glow" | "energy" | "voice";

export type TMotion = Record<TMotionKey, number>;

interface ILegacyOrb {
  state?: TOrbState;
  wave?: boolean;
  thinking?: boolean;
}

export const ORB_STATES = ["idle", "listening", "thinking", "speaking"] as const;

export const MOTION_KEYS = [
  "scale",
  "speed",
  "turbulence",
  "swirl",
  "glow",
  "energy",
  "voice",
] as const satisfies readonly TMotionKey[];

// Adapted from lalia's DEFAULT_MOTION (MIT, github.com/mbenhard/lalia); voice gates the audio level.
export const ORB_TARGETS: Record<TOrbState, TMotion> = {
  idle: { scale: 1, speed: 0.25, turbulence: 0.3, swirl: 0.06, glow: 0.5, energy: 0.3, voice: 0 },
  listening: {
    scale: 1.03,
    speed: 0.4,
    turbulence: 0.45,
    swirl: 0.1,
    glow: 0.75,
    energy: 0.55,
    voice: 1,
  },
  thinking: {
    scale: 0.96,
    speed: 0.7,
    turbulence: 0.5,
    swirl: 1,
    glow: 0.6,
    energy: 0.7,
    voice: 0,
  },
  speaking: {
    scale: 1.04,
    speed: 0.6,
    turbulence: 0.5,
    swirl: 0.15,
    glow: 0.9,
    energy: 0.9,
    voice: 1,
  },
};

export function deriveOrbState(props: ILegacyOrb): TOrbState {
  const { state, wave, thinking } = props;

  if (state) return state;

  if (thinking) return "thinking";

  return wave ? "listening" : "idle";
}

export function deriveDetail(size: number) {
  "worklet";

  return Math.min(Math.max((size - 40) / 120, 0), 1);
}
