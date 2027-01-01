#version 300 es
precision highp float;

in vec4 v_color;
in float v_across;
in float v_half;
uniform float u_ratio;
out vec4 color;

void main() {
  float edge = (v_half - abs(v_across)) * u_ratio + 0.5;
  color = v_color * clamp(edge, 0.0, 1.0);
}
