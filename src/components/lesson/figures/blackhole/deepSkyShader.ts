// ── A deep sky, made by formula ───────────────────────────────────────────────
// What the black hole bends on the home page: stars, a Milky Way with coloured
// nebulae and dust, a few large spiral galaxies and many small far ones. No image
// is loaded. Pasted into blackholeShader.ts, whose noise, stars() and uPix it uses.

import { forwardFrom, type Vec3 } from "../../kit/gl/gl";

type Galaxy = {
  /** Where it is in the sky, in the camera's angles: looking this way puts it behind the hole. */
  yaw: number; pitch: number;
  /** Angular radius, rad; cos of its tilt (1 = seen face on); turn on the sky, rad. */
  radius: number; tilt: number; turn: number;
  /** Colour of the arms. */
  arms: Vec3;
};

// The home camera circles at pitch −0.16, so the ones near that height pass right
// behind the hole one after another, and each becomes an Einstein ring for a while;
// the others sit about 0.4 rad to the side, where the view's corners still show a spiral
export const GALAXIES: Galaxy[] = [
  { yaw: 0.16, pitch: -0.1, radius: 0.24, tilt: 0.62, turn: 0.5, arms: [0.42, 0.62, 1.0] },
  { yaw: 1.25, pitch: -0.2, radius: 0.2, tilt: 0.35, turn: 2.2, arms: [0.75, 0.55, 1.0] },
  { yaw: 2.35, pitch: -0.13, radius: 0.28, tilt: 0.85, turn: 1.1, arms: [0.4, 0.8, 0.95] },
  { yaw: 3.4, pitch: -0.24, radius: 0.18, tilt: 0.5, turn: 0.2, arms: [1.0, 0.6, 0.55] },
  { yaw: 4.4, pitch: -0.12, radius: 0.24, tilt: 0.7, turn: 2.8, arms: [0.5, 0.6, 1.0] },
  { yaw: 5.4, pitch: -0.2, radius: 0.2, tilt: 0.28, turn: 0.9, arms: [0.55, 0.75, 1.0] },
  { yaw: 0.52, pitch: 0.17, radius: 0.13, tilt: 0.55, turn: 0.6, arms: [0.6, 0.7, 1.0] },
  { yaw: 5.85, pitch: -0.4, radius: 0.15, tilt: 0.75, turn: 2.4, arms: [0.85, 0.6, 0.95] },
  { yaw: 1.72, pitch: 0.12, radius: 0.12, tilt: 0.7, turn: 1.4, arms: [0.55, 0.75, 1.0] },
  { yaw: 2.9, pitch: -0.5, radius: 0.15, tilt: 0.6, turn: 2.0, arms: [0.7, 0.6, 1.0] },
  { yaw: 3.85, pitch: 0.12, radius: 0.13, tilt: 0.4, turn: 0.4, arms: [0.5, 0.7, 1.0] },
  { yaw: 4.95, pitch: -0.52, radius: 0.13, tilt: 0.8, turn: 1.0, arms: [0.95, 0.65, 0.7] },
];

/** Where the drawing of a galaxy stops, in radii; its light is gone by then. */
export const EDGE = 1.06;

const n = (v: number) => v.toFixed(5);
// They do not overlap, so the shader picks the one around d and calls spiral() once:
// one call each would be a dozen inlined copies, which Windows (D3D) takes over 10 s to compile
const picks = GALAXIES.map(({ yaw, pitch, radius, tilt, turn, arms }, i) => {
  const c = forwardFrom(yaw, pitch);
  return `  c = vec3(${c.map(n).join(", ")}); if (dot(d, c) > ${n(Math.cos(EDGE * radius))}) { at = c; shape = vec4(${[radius, tilt, turn, i * 7.3].map(n).join(", ")}); arms = vec3(${arms.map(n).join(", ")}); }`;
}).join("\n");

export const DEEP_SKY_GLSL = `
// ── The deep sky ────────────────────────────────────────────────────────────
// A spiral galaxy centred on the direction c. q is the place on its disk: the sky
// around c, laid flat, turned, and stretched to undo the tilt; |q| = 1 is the rim.
vec3 spiral(vec3 d, vec3 c, float radius, float tilt, float turn, vec3 arms, float seed) {
  float along = dot(d, c);
  vec3 e1 = normalize(cross(c, vec3(0.0, 1.0, 0.0))), e2 = cross(c, e1);
  vec2 s = vec2(dot(d, e1), dot(d, e2)) / (along * radius);
  float ct = cos(turn), st = sin(turn);
  s = vec2(ct * s.x + st * s.y, -st * s.x + ct * s.y);
  vec2 q = vec2(s.x, s.y / tilt);
  float r = length(q);
  // The core is a ball, so it is not flattened as much as the disk
  float core = length(vec2(s.x, s.y / mix(tilt, 1.0, 0.6)));
  vec3 col = vec3(1.0, 0.82, 0.55) * (1.5 * exp(-core * core * 90.0) + 0.5 * exp(-core * 9.0));
  float rim = 1.0 - smoothstep(0.55, 1.05, r);
  if (rim > 0.0) {
    // Two arms along a logarithmic spiral, θ = k·ln r, roughened by noise
    float clouds = fbm(vec3(q * 5.0, seed));
    float phase = 2.0 * (atan(q.y, q.x) - 3.1 * log(r + 0.03)) + 2.4 * (clouds - 0.5);
    float arm = pow(0.5 + 0.5 * cos(phase), 2.2);
    float lane = pow(0.5 + 0.5 * cos(phase + 1.1), 5.0);   // dust on the inner edge of each arm
    float grain = vnoise(vec3(q * 26.0, seed + 3.0));
    float disk = exp(-2.6 * r) * rim;
    vec3 tint = mix(vec3(1.0, 0.8, 0.58), arms, smoothstep(0.05, 0.45, r));
    col += tint * disk * (0.16 + 1.7 * arm * (0.25 + clouds) * (0.6 + 0.8 * grain));
    // Pink clouds of hydrogen where stars are being born, along the arms
    col += vec3(1.0, 0.25, 0.42) * disk * arm * 1.8 * smoothstep(0.74, 0.95, grain);
    col *= 1.0 - 0.6 * lane * smoothstep(0.08, 0.25, r) * rim;
  }
  return col * 0.62;
}

// Far galaxies: small soft ellipses, one in some cells of a grid
vec3 farGalaxies(vec3 d) {
  const float sc = 15.0;
  vec3 p = d * sc, id = floor(p);
  if (hash31(id + 41.0) > 0.3) return vec3(0.0);
  vec3 k = hash33(id + 23.0);
  vec3 at = normalize(id + 0.35 + 0.3 * k) * sc, e = p - at;
  vec3 axis = normalize(hash33(id + 71.0) - 0.5);
  float w = 0.035 + 0.075 * k.x * k.x;
  // Squashed along a random axis
  float l = dot(e, axis), dd = (dot(e, e) + 5.0 * l * l) / (w * w);
  vec3 tint = mix(vec3(1.0, 0.72, 0.5), vec3(0.55, 0.72, 1.0), k.y);
  return tint * (0.4 * exp(-dd * 2.5) + 0.12 * exp(-sqrt(dd) * 2.2)) * (0.4 + k.z) * smoothstep(0.32, 0.2, length(e));
}

vec3 deepSky(vec3 d) {
  vec3 col = stars(d);
  // The Milky Way: a warped band, blue at its edges, warm in the middle
  vec3 gn = normalize(vec3(0.25, 0.92, 0.3));
  float warp = fbm(d * 2.3 + 4.0) - 0.5;
  float lat = dot(d, gn) + 0.22 * warp;
  float band = exp(-lat * lat / 0.05);
  float gasA = fbm(d * 4.2 + 1.8 * warp), gasB = fbm(d * 9.0 + 6.0);
  float dust = exp(-lat * lat / 0.004) * smoothstep(0.35, 0.7, gasB);
  vec3 glow = mix(vec3(0.05, 0.075, 0.17), vec3(0.2, 0.14, 0.1), exp(-lat * lat / 0.012));
  col += band * glow * (0.35 + 1.3 * gasA * gasB) * (1.0 - 0.8 * dust);
  // Nebulae: hydrogen glows red-pink, oxygen blue-green
  float neb = smoothstep(0.52, 0.8, gasA);
  col += neb * (0.25 + band) * mix(vec3(0.3, 0.05, 0.13), vec3(0.03, 0.17, 0.22), smoothstep(0.35, 0.65, fbm(d * 1.7 + 9.0))) * (0.4 + gasB);
  // Dim stars too many to count, packed into the band
  vec3 id = floor(d * 210.0);
  vec3 off = d * 210.0 - normalize(id + 0.5) * 210.0;
  float w2 = clamp(uPix * 150.0, 0.12, 0.3);
  if (hash31(id + 3.0) < 0.05 + 0.22 * band) col += vec3(0.75, 0.8, 1.0) * 0.28 * hash31(id + 8.0) * exp(-dot(off, off) / (w2 * w2));
  col += farGalaxies(d);
  vec3 c, at = vec3(0.0), arms = vec3(1.0);
  vec4 shape = vec4(0.0);          // radius, tilt, turn, seed
${picks}
  if (shape.x > 0.0) col += spiral(d, at, shape.x, shape.y, shape.z, arms, shape.w);
  return col;
}
`;
