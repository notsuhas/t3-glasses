import { Skia } from "@shopify/react-native-skia";

import { FIELD } from "./field.ts";

// Voice orb: three wobbling soft donuts over a sliding colour strip.
const BLOB = `
uniform float2 uRes;
uniform float uPx;
uniform float uPhase;
uniform float uSpin;
uniform float uScale;
uniform float uTurbulence;
uniform float uSwirl;
uniform float uGlow;
uniform float uEnergy;
uniform float uLevel;
uniform float uOnset;
uniform float uDetail;
uniform float uCalm;

${FIELD}

float wave(float a, float t, float seed) {
  float w = sin(2.0 * a + 0.9 * t + seed);
  w += 0.7 * sin(3.0 * a - 1.1 * t + seed * 1.7);
  w += 0.5 * sin(4.0 * a + 1.4 * t + seed * 2.3);
  w += 0.3 * sin(6.0 * a - 1.8 * t + seed * 3.1);
  w += 0.2 * sin(9.0 * a + 2.3 * t + seed * 4.3);
  return w / 2.7;
}

// max(0, outerBlob - innerBlob), each a wavy blurred circle.
float donut(float r, float a, float t, float seed, float2 radius, float2 blur, float amp, out float outer) {
  outer = radius.x * (1.0 + amp * wave(a, t, seed));
  float inner = radius.y * (1.0 + 0.7 * amp * wave(a, t, seed + 5.0));
  return max(0.0, soft(outer - r, blur.x) - soft(inner - r, blur.y));
}

half4 main(float2 xy) {
  float2 p = (xy - 0.5 * uRes) / (0.5 * min(uRes.x, uRes.y));
  p.y = -p.y;
  float r = length(p);
  if (r >= 1.0) { return half4(0.0); }

  float a = atan(p.y, p.x);
  float live = 1.0 - uCalm;
  float t = uPhase * 1.6;

  // Breath on a 6 s loop, voice swell, syllable kick, thinking lobes.
  float swell = 0.02 * sin(t * 1.047) + 0.08 * uLevel + 0.04 * uOnset;
  float lobes = 0.035 * uSwirl * sin(3.0 * a - uSpin * 2.0);
  float s = uScale * mix(1.08, 1.0, uDetail) * (1.0 + live * (swell + lobes));
  float amp = live * (0.01 + 0.025 * uTurbulence + 0.06 * uLevel) * mix(0.5, 1.0, uDetail);
  float inner = mix(0.48, 0.58, uDetail);
  float edge = max(0.012, 1.5 * uPx);

  float o0;
  float o1;
  float o2;
  float l0 = donut(r, a, t, 0.0, float2(0.74, inner) * s, float2(edge, 0.1), amp, o0);
  float l1 = donut(r, a, t * 1.1 + 1.15, 2.0, float2(0.71, inner + 0.03) * s, float2(0.03, 0.07), amp * 1.2, o1);
  float l2 = donut(r, a, t * 0.9 + 0.25, 4.0, float2(0.77, inner - 0.1) * s, float2(0.06, 0.14), amp * 0.8, o2);

  float reach = o0 * (0.08 + 0.08 * uGlow + 0.14 * uLevel) * mix(0.6, 1.0, uDetail);
  float fall = exp(-max(r - o0, 0.0) / reach);
  float glow = (0.18 + 0.2 * uGlow + 0.3 * uLevel) * fall * fall * smoothstep(1.0, 0.86, r) * step(o0, r);

  if (l0 + l1 + l2 + glow < 0.002) { return half4(0.0); }

  // Three clocks: UV turns at -75, -90 and -70 deg/s; strip slides with delays 0, 1.15 and 0.25 s.
  float3 c0 = field(p, -1.31 * t + uSpin, slide(t, 0.0));
  float3 c1 = field(p, -1.57 * t + 1.0 + uSpin, slide(t, 1.15));
  float3 c2 = field(p, -1.22 * t + 2.0 + uSpin, slide(t, 0.25));

  float a2 = 0.45 * l2;
  float a1 = 0.7 * l1;
  float a0 = 0.95 * l0;
  float3 col = c0 * glow;
  float alpha = glow;
  col = c2 * a2 + col * (1.0 - a2);
  alpha = a2 + alpha * (1.0 - a2);
  col = c1 * a1 + col * (1.0 - a1);
  alpha = a1 + alpha * (1.0 - a1);
  col = c0 * a0 + col * (1.0 - a0);
  alpha = a0 + alpha * (1.0 - a0);

  // Soft-light rims at the outer and inner radii, plus the thinking shine sweeping round.
  float3 base = col / max(alpha, 0.001);
  float rimOut = exp(-pow((r - o0 + 0.016) / 0.032, 2.0));
  float rimIn = exp(-pow((r - inner * s - 0.05) / 0.05, 2.0));
  float sweep = pow(0.5 + 0.5 * cos(a - uSpin * 3.0), 12.0) * uSwirl * l0;
  base = mix(base, sqrt(base), clamp(0.25 * rimOut + 0.12 * rimIn, 0.0, 1.0));
  base = mix(base, float3(1.0), 0.45 * sweep);
  base *= 0.88 + 0.12 * uEnergy + 0.2 * uLevel + 0.4 * sweep;

  float n = fract(sin(dot(xy, float2(12.9898, 78.233))) * 43758.5453) - 0.5;
  float3 rgb = clamp(base * alpha + n / 255.0, 0.0, alpha);

  return half4(half3(rgb), half(alpha));
}
`;

function compile(source: string) {
  const effect = Skia.RuntimeEffect.Make(source);

  if (!effect) throw new Error("Orb shader failed to compile");

  return effect;
}

export const orbEffect = compile(BLOB);
