// The shaders of the InteractiveUV widget. Only the comments and names are translated.

import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";

// ── Presets ───────────────────────────────────────────────────────────────────
// Bodies are written the way the lesson writes GLSL (FragColor, not
// gl_FragColor). The WebGL preamble in InteractiveUV maps one onto the other.
export type Preset = { id: string; label: string; body: string };

export const uvPresets = (t?: TrackTranslations): Preset[] => [
  {
    id: "uv", label: "UV",
    body: `// ${tx(t, "figUv_cUv1", "Pixel position → [0, 1] on both axes")}
vec2 uv = gl_FragCoord.xy / uResolution;

// ${tx(t, "figUv_cUv2", "red = u (left → right), green = v (bottom → top)")}
FragColor = vec4(uv, 0.0, 1.0);`,
  },
  {
    id: "centered", label: tx(t, "figUv_pCen", "Centered"),
    body: `// ${tx(t, "figUv_cCen1", "Origin in the middle, height is [-1, 1],")}
// ${tx(t, "figUv_cCen2", "width is [-aspect, aspect] so circles stay round")}
vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution) / uResolution.y;

vec3 col = vec3(uv * 0.5 + 0.5, 0.0);

// ${tx(t, "figUv_cCen3", "Ring where length(uv) == 0.5")}
float ring = smoothstep(0.02, 0.0, abs(length(uv) - 0.5));
col = mix(col, vec3(1.0), ring);

FragColor = vec4(col, 1.0);`,
  },
  {
    id: "tiling", label: "fract()",
    body: `vec2 uv = gl_FragCoord.xy / uResolution;

// ${tx(t, "figUv_cTile1", "Scale up, keep only the fractional part:")}
// ${tx(t, "figUv_cTile2", "every tile gets its own [0, 1) UV")}
vec2 cell = fract(uv * uTiles);

FragColor = vec4(cell, 0.0, 1.0);`,
  },
  {
    id: "checker", label: tx(t, "figUv_pCheck", "Checker"),
    body: `vec2 uv = gl_FragCoord.xy / uResolution;

// ${tx(t, "figUv_cCheck", "floor() gives the integer id of each tile")}
vec2  id = floor(uv * uTiles);
float c  = mod(id.x + id.y, 2.0);

FragColor = vec4(vec3(c), 1.0);`,
  },
  {
    id: "polar", label: tx(t, "figUv_pPolar", "Polar"),
    body: `vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution) / uResolution.y;

float angle = atan(uv.y, uv.x);   // [-PI, PI]
float r     = length(uv);         // ${tx(t, "figUv_cPol1", "distance from the centre")}

// ${tx(t, "figUv_cPol2", "red = angle mapped to [0, 1], green = radius")}
FragColor = vec4(angle / 6.2831853 + 0.5, r, 0.0, 1.0);`,
  },
  {
    id: "mouse", label: tx(t, "figUv_pMouse", "Mouse"),
    body: `vec2 uv = gl_FragCoord.xy / uResolution;
vec2 m  = uMouse / uResolution;   // ${tx(t, "figUv_cMouse1", "cursor, also in UV space")}

// ${tx(t, "figUv_cMouse2", "Distance from this fragment to the cursor")}
float d = distance(uv, m);

vec3 col = vec3(uv, 0.0) * 0.35;
col += vec3(1.0, 0.8, 0.3) * smoothstep(0.25, 0.0, d);

FragColor = vec4(col, 1.0);`,
  },
  {
    id: "time", label: "uTime",
    body: `vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution) / uResolution.y;

float angle = atan(uv.y, uv.x) + uTime;
float r     = length(uv);
float bands = sin(angle * 6.0 + r * 10.0) * 0.5 + 0.5;

FragColor = vec4(bands, bands * 0.5, 1.0 - bands, 1.0);`,
  },
];

// What the reader sees above the editable body.
export const uvHeader = (t?: TrackTranslations) => `uniform vec2  uResolution;  // ${tx(t, "figUv_hRes", "canvas size, in fragments")}
uniform float uTime;        // ${tx(t, "figUv_hTime", "seconds since start")}
uniform float uTiles;       // ${tx(t, "figUv_hTiles", "the tiles slider")}
uniform vec2  uMouse;       // ${tx(t, "figUv_hMouse", "cursor, in fragments")}

out vec4 FragColor;

void main() {`;
