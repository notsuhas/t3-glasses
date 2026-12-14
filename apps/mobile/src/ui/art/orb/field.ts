// Sliding colour strip that tints the orb: cyan and violet clusters over a blue wash.
export const FIELD = `
const float3 CYAN = float3(0.161, 0.922, 0.863);
const float3 CYAN_MID = float3(0.56, 0.97, 0.94);
const float3 CYAN_HOT = float3(0.88, 1.0, 0.98);
const float3 SKY = float3(0.169, 0.671, 1.0);
const float3 BLUE = float3(0.173, 0.388, 1.0);
const float3 VIOLET = float3(0.592, 0.373, 1.0);
const float3 VIOLET_MID = float3(0.77, 0.67, 1.0);
const float3 VIOLET_HOT = float3(0.95, 0.92, 1.0);

// Logistic fit of the erf edge 0.5 * (1 + erf(d / (sqrt(2) * s))).
float soft(float d, float s) {
  return 1.0 / (1.0 + exp(-1.702 * d / s));
}

float ellipse(float2 q, float2 c, float2 radius, float s) {
  return soft(1.0 - length((q - c) / radius), s);
}

float3 screen(float3 a, float3 b) {
  return 1.0 - (1.0 - a) * (1.0 - b);
}

float3 cluster(float3 col, float2 q, float x, float3 body, float3 mid, float3 hot) {
  col = mix(col, body, ellipse(q, float2(x, 0.0), float2(0.75, 0.62), 0.4));
  col = mix(col, mid, 0.8 * ellipse(q, float2(x, 0.05), float2(0.4, 0.32), 0.32));
  return mix(col, hot, 0.8 * ellipse(q, float2(x, 0.08), float2(0.16, 0.13), 0.3));
}

// Normalised sigmoid slide 0 -> 2.6 over 3 s and back over 3 s.
float slide(float t, float delay) {
  float x = fract((t - delay) / 6.0) * 2.0;
  x = x < 1.0 ? x : 2.0 - x;
  return 2.6 * x * x * (3.0 - 2.0 * x);
}

float3 field(float2 p, float angle, float offset) {
  float c = cos(angle);
  float s = sin(angle);
  float2 q = float2(c * p.x - s * p.y, s * p.x + c * p.y) * 1.3 + float2(offset, 0.0);
  float3 col = mix(BLUE, SKY, 0.3);
  col = screen(col, SKY * 0.55 * ellipse(q, float2(0.6, 0.0), float2(0.48), 0.48));
  col = screen(col, SKY * 0.45 * ellipse(q, float2(1.8, 0.2), float2(0.48), 0.48));
  col = screen(col, SKY * 0.5 * ellipse(q, float2(3.0, -0.2), float2(0.48), 0.48));
  col = cluster(col, q, 0.0, CYAN, CYAN_MID, CYAN_HOT);
  col = cluster(col, q, 1.18, VIOLET, VIOLET_MID, VIOLET_HOT);
  col = cluster(col, q, 2.39, CYAN, CYAN_MID, CYAN_HOT);
  return cluster(col, q, 3.6, VIOLET, VIOLET_MID, VIOLET_HOT);
}
`;
