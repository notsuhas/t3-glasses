import { space } from "../../../ui/theme/tokens.ts";

export const KEYBOARD_GAP = space.sm;

export const FOOTER_CLEARANCE = 54 + 44 + space.md + space.xs + KEYBOARD_GAP + space.lg;

export function largeHero(height: number) {
  return Math.round(Math.min(Math.max(height * 0.3, 200), 290));
}
