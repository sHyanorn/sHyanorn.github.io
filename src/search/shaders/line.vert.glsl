#version 300 es
precision highp float;

layout(location = 0) in vec2 a_from;
layout(location = 1) in vec2 a_to;
layout(location = 2) in vec2 a_alpha;
layout(location = 3) in float a_width;
uniform vec3 u_lit;
out vec4 v_color;
out float v_across;
out float v_half;

#include plane

void main() {
  vec2 from = place(a_from).xy;
  vec2 to = place(a_to).xy;
  float along = float(gl_VertexID >> 1);
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  vec2 run = to - from;
  vec2 normal = vec2(-run.y, run.x) / max(length(run), 0.001);
  v_half = 0.5 * a_width;
  v_across = side * (v_half + 1.0);
  vec2 p = mix(from, to, along) + normal * v_across;
  float alpha = mix(a_alpha.x, a_alpha.y, along) * shown(p);
  v_color = vec4(u_lit, 1.0) * alpha;
  gl_Position = clip(p);
}
