export const dot = { size: 6, active: 12, stride: 12 };

const extra = dot.active - dot.size;

export function dotGeometry(index: number, page: number) {
  "worklet";

  const offset = index - page;
  const focus = 1 - Math.min(1, Math.abs(offset));

  return {
    width: dot.size + extra * focus,
    shift: extra * Math.max(0, Math.min(1, offset)),
    focus,
  };
}
