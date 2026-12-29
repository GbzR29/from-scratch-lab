// ── Track engravings ────────────────────────────────────────────────────────
// The ink drawing of each track (public/home/<id>.webp, on white) and the tint
// behind it, in the order in which the home page shows the tracks.
// `green` = its disc is green, which the dark theme has to brighten (theme.css).
// A new track needs an entry here (tests/homeFigures.test.ts checks).

export const TRACK_ART: Record<string, { tint: string; green?: true }> = {
  opengl: { tint: "#ffddc3" },
  math: { tint: "#cedffe" },
  physics: { tint: "#dfcefa" },
  asm: { tint: "#d0efda", green: true },
  glsl: { tint: "#ffdcbe" },
  gamedev: { tint: "#d2defd" },
  cpp: { tint: "#dbefc9", green: true },
  ai: { tint: "#e5d5fc" },
  genai: { tint: "#ffd5bc" },
  chemistry: { tint: "#d9f5ce", green: true },
  music: { tint: "#f5d2e1" },
  algorithms: { tint: "#c6dcfb" },
  vulkan: { tint: "#ffc9c1" },
  sdl3: { tint: "#ffdbb0" },
};
