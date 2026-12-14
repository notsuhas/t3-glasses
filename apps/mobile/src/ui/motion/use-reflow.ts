import { reflow } from "./presets.ts";
import { useReduced } from "./use-reduced.ts";

export function useReflow() {
  return useReduced() ? {} : { layout: reflow };
}
