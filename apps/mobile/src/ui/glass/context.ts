import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import { createContext } from "react";

export const supportsGlass = isGlassEffectAPIAvailable() && isLiquidGlassAvailable();

export const GlassContext = createContext(false);

export const InteractiveGlassContext = createContext(false);
