import { space } from "../../../ui/theme/tokens.ts";

export const KEYBOARD_GAP = space.sm;

// Footer floats over the stage, so scroll content pads by its height plus the bottom inset.
export const FOOTER_HEIGHT = space.xxl + 54 + space.xs + 44;

export const FOOTER_CLEARANCE = 54 + 44 + space.md + space.xs + KEYBOARD_GAP + space.lg;

export function largeHero(height: number) {
  return Math.round(Math.min(Math.max(height * 0.3, 200), 290));
}
