// From the plane to the screen, as geometry.ts does it.
const int MAX_BOXES = 24;
uniform vec2 u_size;
uniform vec3 u_fit;
uniform float u_ratio;
uniform vec4 u_lens;
uniform vec2 u_foot;
uniform vec2 u_clear;
uniform vec4 u_boxes[MAX_BOXES];
uniform int u_count;

/** Where a point of the plane shows, in CSS px, and how much the lens enlarges it. */
vec3 place(vec2 at) {
  vec2 p = at * u_fit.x + u_fit.yz;
  vec2 v = p - u_lens.xy;
  float r = length(v) / u_lens.z;
  if (r >= 1.0) return vec3(p, 1.0);
  float k = (1.0 + u_lens.w) / (1.0 + u_lens.w * r);
  return vec3(u_lens.xy + v * k, k);
}

/** 0 at the text and the foot of the field, 1 in the open. */
float shown(vec2 p) {
  float s = 1.0 - smoothstep(u_foot.x, u_foot.y, p.y);
  for (int i = 0; i < u_count; i++) {
    vec4 box = u_boxes[i];
    vec2 away = max(max(box.xy - p, p - box.zw), 0.0);
    s = min(s, smoothstep(u_clear.x, u_clear.y, length(away)));
  }
  return s;
}

vec4 clip(vec2 p) {
  return vec4(p / u_size * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}
