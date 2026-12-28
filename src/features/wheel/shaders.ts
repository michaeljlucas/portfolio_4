/*
  Two small programs that run on the graphics card, written in its own language, GLSL.
  "uniform" is a value we send in. "in" and "out" pass values along.
*/

/** Runs once for each corner of the card: where on the screen does it go? */
export const vertexShader = `#version 300 es
in vec2 corner;          // from -0.5 to 0.5, with y pointing down like in CSS
uniform vec2 cardSize;   // in px
uniform float cardOffset; // how far down the strip this card is, in px
uniform vec2 viewSize;   // in px
out vec2 imagePoint;     // which part of the picture belongs here, 0 to 1

void main() {
  imagePoint = corner + 0.5;

  vec2 position = corner * cardSize;
  position.y += cardOffset;

  // WebGL's screen runs from -1 to 1, with y pointing up
  gl_Position = vec4(position.x * 2.0 / viewSize.x, -position.y * 2.0 / viewSize.y, 0.0, 1.0);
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
