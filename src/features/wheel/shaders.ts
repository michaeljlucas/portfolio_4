/*
  Two small programs that run on the graphics card, written in its own language, GLSL.
  "uniform" is a value we send in. "in" and "out" pass values along.
*/

/** Runs once for each point on the card's slices: where on the screen does it go? */
export const vertexShader = `#version 300 es
in vec2 point;            // on the card, from -0.5 to 0.5, with y pointing down like in CSS
uniform vec2 cardSize;    // in px
uniform float cardOffset; // how far down the strip this card is, in px
uniform float curvature;  // 0 is flat, 1 / radius is a full circle
uniform float viewerDistance;
uniform vec2 viewSize;    // in px
out vec2 imagePoint;      // which part of the picture belongs here, 0 to 1

void main() {
  imagePoint = point + 0.5;

  // How far along the strip this point is, measured from the middle of the screen
  float along = cardOffset + point.y * cardSize.y;

  // Flat: straight down the screen
  float x = point.x * cardSize.x;
  float y = -along;
  float z = 0.0;

  // Bent: the same distance, but walked around a circle instead of down a line.
  // The check avoids dividing by zero.
  if (curvature > 0.000001) {
    float angle = along * curvature;
    y = -sin(angle) / curvature;
    z = (cos(angle) - 1.0) / curvature;
  }

  // The last number is what everything gets divided by, so far things come out smaller.
  // The third is the depth, used to decide which pixels are in front.
  float distance = viewerDistance - z;
  gl_Position = vec4(vec2(x, y) * viewerDistance * 2.0 / viewSize, -z, distance);
}`

/** Runs once for each pixel inside the card: what color is it? */
export const fragmentShader = `#version 300 es
precision highp float;
in vec2 imagePoint;
uniform sampler2D image;
out vec4 color;

void main() {
  color = texture(image, imagePoint);
}`
