#version 300 es
precision highp float;

in vec4 v_color;
in float v_radius;
out vec4 color;

void main() {
  float r = length(gl_PointCoord - 0.5) * (2.0 * v_radius + 2.0);
  color = v_color * clamp(v_radius + 0.5 - r, 0.0, 1.0);
}
