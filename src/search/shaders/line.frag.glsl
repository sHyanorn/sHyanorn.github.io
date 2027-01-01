#version 300 es
precision highp float;
precision highp int;

in vec4 v_color;
in float v_across;
in float v_half;
in vec2 v_at;
out vec4 color;

#include plane

void main() {
  float edge = (v_half - abs(v_across)) * u_ratio + 0.5;
  // A line can cross the text between two ends in the open.
  color = v_color * clamp(edge, 0.0, 1.0) * shown(v_at);
}
