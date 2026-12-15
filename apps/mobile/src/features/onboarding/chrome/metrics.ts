import { space } from "../../../ui/theme/tokens.ts";

export const KEYBOARD_GAP = space.sm;

export const LINK_ROW = 32;

// Footer floats over the stage, so scroll content pads by its height plus the bottom inset.
export const FOOTER_HEIGHT = space.xxl + 54 + space.sm + LINK_ROW;

// The link row already leaves air above the home indicator, so the inset can give some back.
export function footerPad(bottom: number) {
  return Math.max(bottom - space.sm, space.lg);
}

export const FOOTER_CLEARANCE = FOOTER_HEIGHT + KEYBOARD_GAP + space.xxl;

export function largeHero(height: number) {
  return Math.round(Math.min(Math.max(height * 0.3, 200), 290));
}
