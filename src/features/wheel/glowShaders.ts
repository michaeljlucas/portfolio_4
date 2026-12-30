/* The shaders for the three passes in glow.ts. All of them fill a whole picture. */

/** One triangle twice the size of the picture, so the picture fits inside it. No points needed. */
export const fullScreenShader = `#version 300 es
void main() {
  // Vertex 0, 1 and 2 become (0, 0), (2, 0) and (0, 2)
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

/** Pass 1: a tiny copy of the front picture */
export const averageShader = `#version 300 es
precision highp float;
uniform sampler2D front;
uniform sampler2D next;
uniform float share;  // 0 is only the front card, 1 is only the next one
uniform float amount; // how much of the new picture to add in this frame, 0 to 1
out vec4 color;

void main() {
  vec2 at = gl_FragCoord.xy / vec2(32.0, 30.0);
  // Level 5 is the picture halved in size five times: 960 x 880 becomes 30 x 27
  vec3 picture = mix(textureLod(front, at, 5.0).rgb, textureLod(next, at, 5.0).rgb, share);
  color = vec4(picture, 1.0) * amount;
}`

/** Pass 2: the light around the card */
export const spreadShader = `#version 300 es
precision highp float;
uniform sampler2D tiny;
uniform float pixelSize; // how many px on the page one pixel here stands for
uniform vec2 center;     // the middle of the card, in px from the bottom left
uniform vec2 halfCard;   // half the card's size, in px
uniform float reach;     // the distance that counts as 1, in px
uniform float strength;  // 0 to 1
out vec4 color;

const int SAMPLES = 20;
// Turning by this angle each time (137.5 degrees) spreads points evenly, like sunflower seeds
const float GOLDEN_ANGLE = 2.39996;

void main() {
  vec2 fromCenter = gl_FragCoord.xy * pixelSize - center;

  // The nearest point on the card. Outside the card, that is somewhere on its edge.
  vec2 nearest = clamp(fromCenter / halfCard, -1.0, 1.0) * 0.5 + 0.5;
  nearest.y = 1.0 - nearest.y; // pictures start at the top, WebGL at the bottom
  float away = length(max(abs(fromCenter) - halfCard, 0.0)) / reach;

  // Blur: average many points around it. Farther from the card, they are farther apart.
  float radius = 0.12 + 0.5 * min(away, 0.8);
  vec3 light = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    float step = float(i) + 0.5;
    float spreadOut = sqrt(step / float(SAMPLES));
    float angle = step * GOLDEN_ANGLE;
    float weight = 1.0 - 0.6 * spreadOut;
    light += texture(tiny, nearest + vec2(cos(angle), sin(angle)) * spreadOut * radius).rgb * weight;
    total += weight;
  }
  light /= total;

  // Averaging makes colors gray, so push them away from gray again
  float gray = dot(light, vec3(0.3, 0.59, 0.11));
  light = max(mix(vec3(gray), light, 1.45), 0.0);

  // Fade with distance, and hold back bright pictures so the text stays readable
  light *= (0.1 + 0.9 * exp(-away * 3.2)) / (1.0 + gray * 1.6);
  color = vec4(light * strength, 1.0);
}`

/** Pass 3: scaled up to the screen, with grain */
export const finishShader = `#version 300 es
precision highp float;
uniform sampler2D soft;
uniform vec2 canvasSize; // in canvas pixels
uniform float sharpness; // canvas pixels for each px on the page
uniform bool lightPage;
out vec4 color;

/** A number from 0 to 1 that looks random, but is always the same for the same place */
float random(vec2 place) {
  vec2 p = fract(place * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}

void main() {
  vec3 light = texture(soft, gl_FragCoord.xy / canvasSize).rgb;
  // The grain hides the faint bands that smooth colors get on a screen
  float grain = random(floor(gl_FragCoord.xy / max(1.0, sharpness * 0.75))) - 0.5;
  float brightest = max(light.r, max(light.g, light.b));

  if (lightPage) {
    // You can't add light to a page that is already bright, so tint it instead: keep only
    // which color the light is, mix that with white, and make it as solid as the light was strong
    vec3 hue = light / max(brightest, 0.001);
    float solid = clamp(brightest * 2.4, 0.0, 0.9);
    vec3 tint = mix(vec3(1.0), hue, 0.34) + grain * 0.02;
    color = vec4(min(tint, 1.0) * solid, solid);
    return;
  }

  light = max(light * (1.0 + grain * 0.16) + grain * 0.008, 0.0);
  // Only as solid as it is bright, so the page's own color shows where there is no light
  color = vec4(light, max(light.r, max(light.g, light.b)));
}`
