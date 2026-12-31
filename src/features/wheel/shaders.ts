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
uniform float wheelDepth; // how far behind the front card the wheel's middle is, in px
uniform float tilt;       // turned sideways, like opening a door. In radians
uniform float lean;       // tipped over, like a clock hand. In radians
uniform float pullBack;   // how far the wheel moves away, in px
uniform float viewerDistance;
uniform vec2 viewSize;    // in px
uniform vec2 center;      // where the front card goes, from the middle of the view, in px
uniform float blur;       // how far out of focus the card is, in px. 0 is sharp.
out vec2 imagePoint;      // which part of the picture belongs here, 0 to 1
out vec3 place;           // where this point is in space
out vec3 facing;          // which way the surface points here

/** Turns a point around the middle by an angle */
vec2 turn(vec2 point, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec2(point.x * c + point.y * s, point.y * c - point.x * s);
}

void main() {
  // A blurred edge spreads outwards too, so make room for it on every side
  vec2 spot = point * (1.0 + 2.0 * blur / cardSize);
  imagePoint = spot + 0.5;

  // How far along the strip this point is, measured from the middle of the screen
  float along = cardOffset + spot.y * cardSize.y;

  // Flat: straight down the screen, facing the viewer
  place = vec3(spot.x * cardSize.x, -along, 0.0);
  facing = vec3(0.0, 0.0, 1.0);

  // Bent: the same distance, but walked around a circle instead of down a line.
  // The check avoids dividing by zero.
  if (curvature > 0.000001) {
    float angle = along * curvature;
    place.y = -sin(angle) / curvature;
    place.z = (cos(angle) - 1.0) / curvature;
    facing = vec3(0.0, -sin(angle), cos(angle));
  }

  // Tilt around the wheel's middle, not the front card, so it turns on the spot
  place.z += wheelDepth;
  place.xz = turn(place.xz, tilt);
  facing.xz = turn(facing.xz, tilt);
  place.z -= wheelDepth;

  place.xy = turn(place.xy, lean);
  facing.xy = turn(facing.xy, lean);

  place.z -= pullBack;

  // The last number is what everything gets divided by, so far things come out smaller.
  // The third is the depth, used to decide which pixels are in front.
  float distance = viewerDistance - place.z;
  // Multiplying center by distance cancels that division, so it shifts everything equally.
  vec2 onScreen = place.xy * viewerDistance + center * distance;
  gl_Position = vec4(onScreen * 2.0 / viewSize, -place.z, distance);
}`

/** Runs once for each pixel inside the card: what color is it? */
export const fragmentShader = `#version 300 es
precision highp float;
in vec2 imagePoint;
in vec3 place;
in vec3 facing;
uniform sampler2D image;
uniform vec2 cardSize;    // in px
uniform float cornerReach; // how far along each edge the corner's curve starts, in px
uniform float bend;       // 0 is flat, 1 is the full wheel
uniform float brightness; // 0 is the page's color, 1 is normal
uniform vec3 paper;       // the page's color. Dim things fade into it: black, or light gray.
uniform float opacity;    // 0 is see-through, 1 is solid
uniform float viewerDistance;
uniform float blur;       // how far out of focus the card is, in px. 0 is sharp.
// How much wider and taller than the card this copy is. 0 for a normal card.
uniform vec2 spill;
out vec4 color;

// Where the light comes from: above, slightly left, and in front
const vec3 LIGHT = vec3(-0.15, 0.35, 1.0);
// A second light from higher up, only for the shine
const vec3 SHINE = vec3(-0.2, 0.75, 0.8);

// How square the corner is. 2 would be a circle. This is the same curve as
// superellipse(2.13) in our CSS, because 2 to the power of 2.13 is 4.38.
const float SQUARENESS = 4.38;

/** How far outside the card's edge this pixel is, in px. Below 0 is inside. */
float outside() {
  // Using abs() folds the card in four, so one corner does for all of them
  vec2 fromMiddle = abs(imagePoint - 0.5) * cardSize;
  vec2 curveStart = cardSize * 0.5 - cornerReach;
  vec2 intoCorner = max(fromMiddle - curveStart, 0.0) / cornerReach;
  float curve = pow(pow(intoCorner.x, SQUARENESS) + pow(intoCorner.y, SQUARENESS), 1.0 / SQUARENESS);
  return (curve - 1.0) * cornerReach;
}

/**
 * Which part of the picture to show. It always fills the card, like object-fit: cover.
 * A card that is too short crops the top and bottom, and one that is too narrow the sides.
 */
vec2 cropped() {
  vec2 pictureSize = vec2(textureSize(image, 0));
  float wider = (cardSize.x / cardSize.y) / (pictureSize.x / pictureSize.y);
  vec2 shown = min(vec2(wider, 1.0 / wider), 1.0);
  return (imagePoint - 0.5) * shown + 0.5;
}

/**
 * The picture, out of focus: the average of 32 spots in a circle around this one.
 * Each spot turns by the golden angle from the last, which spreads them out evenly.
 */
vec3 blurredPicture(vec2 middle) {
  const float SPOTS = 32.0;
  const float GOLDEN_ANGLE = 2.39996;
  // Read from a smaller copy of the picture, with pixels big enough to fill the gaps between spots
  float pixelsPerPx = float(textureSize(image, 0).x) / cardSize.x;
  float level = max(log2(blur * pixelsPerPx * 2.0 / sqrt(SPOTS)), 0.0);
  vec3 total = vec3(0.0);
  for (float i = 0.5; i < SPOTS; i++) {
    float angle = i * GOLDEN_ANGLE;
    vec2 away = vec2(cos(angle), sin(angle)) * sqrt(i / SPOTS) * blur;
    total += textureLod(image, middle + away / cardSize, level).rgb;
  }
  return total / SPOTS;
}

/** The color a card casts to its left, under the sidebar: its picture, mirrored and blurry */
vec4 spilledLight() {
  // This copy is bigger than the card, so work out where the card itself would be
  vec2 onCard = (imagePoint - 0.5) * spill + 0.5;
  float away = -onCard.x; // how far left of the card, in card widths
  if (away < 0.0) discard;
  // Level 6 is the picture halved in size six times: 15 x 13
  vec3 light = textureLod(image, vec2(min(away, 0.9), onCard.y), 6.0).rgb;
  if (paper.g > 0.5) {
    // On a light page a dark video would only look like dirt, so keep a pale tint of its color
    float brightest = max(light.r, max(light.g, light.b));
    light = mix(vec3(1.0), light / max(brightest, 0.001), 0.34);
  }
  float ends = smoothstep(0.0, 0.22, imagePoint.y) * smoothstep(1.0, 0.78, imagePoint.y);
  float fade = 1.0 - smoothstep(0.25, 0.69, away);
  return vec4(mix(paper, light, brightness), 1.0) * 0.95 * ends * fade * opacity;
}

void main() {
  if (spill.x > 0.0) {
    color = spilledLight();
    return;
  }

  // Fade out over the last pixel, so the edge is smooth and not a staircase.
  // fwidth() says how much the distance changes from one screen pixel to the next.
  float edge = outside();
  float onePixel = max(fwidth(edge), 0.001);
  // A blurred card gets a soft edge too. It spreads as far out as in, so the card keeps its size.
  float cover = 1.0 - smoothstep(-onePixel - blur, blur, edge);
  // Skip empty pixels completely, so they can't hide the cards behind them
  if (cover < 0.01) discard;

  vec3 surface = normalize(facing);
  vec3 toViewer = normalize(vec3(0.0, 0.0, viewerDistance) - place);
  vec3 picture = blur > 0.0 ? blurredPicture(cropped()) : texture(image, cropped()).rgb;

  // dot() compares two directions: 1 is the same way, 0 is side on, below 0 is facing away
  float towardViewer = dot(surface, toViewer);

  if (towardViewer < 0.0) {
    // The back of a card: mostly gray, and faint. On a light page it needs to be less faint.
    float gray = dot(picture, vec3(0.3, 0.6, 0.1));
    float strength = mix(0.2, 0.55, paper.g) * (0.5 - 0.5 * towardViewer);
    picture = mix(paper, mix(vec3(gray), picture, 0.45), strength);
  } else {
    // The front: brighter where it faces the light, with a soft shine
    float light = 0.3 + 0.75 * max(dot(surface, normalize(LIGHT)), 0.0);
    vec3 halfway = normalize(toViewer + normalize(SHINE));
    float shine = 0.16 * pow(max(dot(surface, halfway), 0.0), 40.0);
    // At rest the picture shows exactly as it is
    picture = mix(picture, mix(paper, picture, light) + shine, bend);
  }

  // The color is already multiplied by the cover, which is how browsers blend a canvas
  color = vec4(mix(paper, picture, brightness), 1.0) * cover * opacity;
}`
