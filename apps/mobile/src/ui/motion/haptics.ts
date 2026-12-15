import { Presets, Settings, usePatternComposer, type Pattern } from "react-native-pulsar";

export const haptics = {
  listening: Presets.System.impactSoft,
  doubleTap: Presets.System.impactLight,
  drawerCommit: Presets.System.impactLight,
  sheetCommit: Presets.System.impactLight,
  runFinished: Presets.System.notificationSuccess,
  approvalNeeded: Presets.System.notificationWarning,
  runFailed: Presets.System.notificationError,
  destructiveConfirm: Presets.System.notificationError,
};

export const setHapticsEnabled = Settings.enableHaptics;

Settings.enableSound(false);

function constant(value: number, duration: number) {
  return [
    { time: 0, value },
    { time: duration, value },
  ];
}

const patterns = {
  startTalking: {
    discretePattern: [],
    continuousPattern: {
      amplitude: constant(0.24, 302),
      frequency: constant(0.16, 302),
    },
  },
  stopTalking: {
    discretePattern: [
      { time: 0, amplitude: 0.41, frequency: 0.71 },
      { time: 177, amplitude: 0.35, frequency: 0.54 },
    ],
    continuousPattern: { amplitude: [], frequency: [] },
  },
  listening: {
    discretePattern: [{ time: 517, amplitude: 0.5, frequency: 0.5 }],
    continuousPattern: {
      amplitude: constant(0.25, 600),
      frequency: constant(0.2, 600),
    },
  },
  womp: {
    discretePattern: [{ time: 0, amplitude: 0.8, frequency: 0.4 }],
    continuousPattern: {
      amplitude: [
        { time: 0, value: 0 },
        { time: 150, value: 0.4 },
        { time: 300, value: 0 },
      ],
      frequency: [
        { time: 0, value: 0.4 },
        { time: 300, value: 0 },
      ],
    },
  },
  boing: {
    discretePattern: [{ time: 0, amplitude: 0.5, frequency: 1 }],
    continuousPattern: {
      amplitude: [
        { time: 0, value: 0.5 },
        { time: 150, value: 0.2 },
        { time: 300, value: 0 },
      ],
      frequency: [
        { time: 0, value: 0 },
        { time: 80, value: 1 },
        { time: 300, value: 1 },
      ],
    },
  },
  onboarding: {
    discretePattern: [
      { time: 0, amplitude: 0.25, frequency: 0.35 },
      { time: 130, amplitude: 0.5, frequency: 0.55 },
      { time: 280, amplitude: 0.85, frequency: 0.8 },
    ],
    continuousPattern: { amplitude: [], frequency: [] },
  },
} satisfies Record<string, Pattern>;

export function useHapticPattern(name: keyof typeof patterns) {
  return usePatternComposer(patterns[name]).play;
}

export function useOnboardingHaptic() {
  return useHapticPattern("onboarding");
}
