import { Presets, Settings, usePatternComposer, type Pattern } from "react-native-pulsar";

export const haptics = {
  listening: Presets.System.impactLight,
  doubleTap: Presets.System.impactLight,
  drawerCommit: Presets.System.impactLight,
  sheetCommit: Presets.System.impactLight,
  runFinished: Presets.System.notificationSuccess,
  approvalNeeded: Presets.System.notificationWarning,
  runFailed: Presets.System.notificationError,
  destructiveConfirm: Presets.System.notificationError,
};

export const setHapticsEnabled = Settings.enableHaptics;

const completion: Pattern = {
  discretePattern: [
    { time: 0, amplitude: 0.25, frequency: 0.35 },
    { time: 130, amplitude: 0.5, frequency: 0.55 },
    { time: 280, amplitude: 0.85, frequency: 0.8 },
  ],
  continuousPattern: { amplitude: [], frequency: [] },
};

export function useOnboardingHaptic() {
  return usePatternComposer(completion).play;
}
