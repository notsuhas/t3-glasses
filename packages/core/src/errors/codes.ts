export const ERROR_CODES = [
  "t3_unreachable",
  "t3_protocol_mismatch",
  "t3_unauthorized",
  "t3_rejected",
  "glasses_unavailable",
  "audio_unavailable",
  "settings_invalid",
] as const;

export type TErrorCode = (typeof ERROR_CODES)[number];
