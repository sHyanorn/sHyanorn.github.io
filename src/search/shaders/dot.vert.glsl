#version 300 es
precision highp float;

layout(location = 0) in vec2 a_at;
layout(location = 1) in float a_radius;
layout(location = 2) in float a_alpha;
layout(location = 3) in float a_lit;
uniform vec3 u_rest;
uniform vec3 u_lit;
out vec4 v_color;
out float v_radius;

#include plane

void main() {
  vec3 p = place(a_at);
  float alpha = a_alpha * shown(p.xy);
  float radius = a_radius * (1.0 + 0.35 * (p.z - 1.0) * (1.0 - a_lit));
  v_color = vec4(mix(u_rest, u_lit, a_lit), 1.0) * alpha;
  v_radius = radius * u_ratio;
  gl_Position = alpha > 0.0 ? clip(p.xy) : vec4(2.0, 2.0, 0.0, 1.0);
  gl_PointSize = 2.0 * v_radius + 2.0;
}
