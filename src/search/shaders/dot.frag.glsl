#version 300 es
precision highp float;

in vec4 v_color;
in float v_radius;
out vec4 color;

void main() {
  float r = length(gl_PointCoord - 0.5) * (2.0 * v_radius + 2.0);
  // The soft edge adds a twelfth of a pixel's worth to the radius squared,
  // which the smallest dots would show beside the still picture's.
  float area = v_radius * v_radius;
  color = v_color * clamp(v_radius + 0.5 - r, 0.0, 1.0) * area / (area + 0.0833);
}
