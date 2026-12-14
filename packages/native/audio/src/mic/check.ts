// Known issue: HFP can open and carry only silence (iPhone 17 on iOS 26), so check real levels.
const MIC_CHECK_WINDOWS = 100;

const MIC_SILENCE_RMS = 0.002;

export type TMicCheck = "pending" | "ok" | "silent";

export function deriveMicCheck(levels: readonly number[], windows = MIC_CHECK_WINDOWS): TMicCheck {
  if (levels.some((rms) => rms > MIC_SILENCE_RMS)) return "ok";

  return levels.length >= windows ? "silent" : "pending";
}
