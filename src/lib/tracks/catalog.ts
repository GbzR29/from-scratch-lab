// src/lib/tracks/catalog.ts
// The single list of learning tracks: identity, route and presentation data.
// Plain data only — no chapter content is imported here.
//
// To add a track: add an entry here, then register its chapters in ./index.ts
// (tracks without chapters show up as "coming soon" on the home page).

export type TrackStatus = "available" | "coming-soon";

/** The home page groups the tracks by area, in this order. */
export const TRACK_AREAS = ["computing", "graphics", "science", "music"] as const;
export type TrackArea = (typeof TRACK_AREAS)[number];

export interface TrackInfo {
  id: string;
  /** The /[trackPath] route segment. Changing it breaks existing URLs. */
  path: string;
  title: string;
  accentColor: string;
  status: TrackStatus;
  area: TrackArea;
  /** Shown on the home page card only while the track has no chapters yet. */
  plannedLessons: number;
  /** Translation keys (learning bundle) for the card, with an English fallback. */
  levelKey: string;
  levelFallback?: string;
  descKey: string;
  descFallback?: string;
}

export const TRACK_CATALOG: TrackInfo[] = [
  {
    id: "cpp", path: "C++", title: "C/C++", accentColor: "#3b82f6", status: "available", area: "computing", plannedLessons: 30,
    levelKey: "begAdv", descKey: "trackCppDesc",
  },
  {
    id: "asm", path: "Assembly", title: "x86-64 Assembly", accentColor: "#64748b", status: "available", area: "computing", plannedLessons: 16,
    levelKey: "intermediate", descKey: "trackAsmDesc",
  },
  {
    id: "opengl", path: "OpenGL", title: "OpenGL 4.6", accentColor: "#8b5cf6", status: "available", area: "graphics", plannedLessons: 13,
    levelKey: "intermediate", descKey: "trackOpenglDesc",
  },
  {
    id: "glsl", path: "GLSL", title: "GLSL Shaders", accentColor: "#EC4899", status: "available", area: "graphics", plannedLessons: 6,
    levelKey: "intermediate", levelFallback: "Intermediate",
    descKey: "trackGlslDesc", descFallback: "Master GLSL types, built-in functions, SDFs, procedural noise and shader techniques — from first principles to a production-ready Shader class.",
  },
  {
    id: "sdl3", path: "SDL3", title: "SDL3 Framework", accentColor: "#22c55e", status: "available", area: "graphics", plannedLessons: 10,
    levelKey: "beginner", descKey: "trackSdlDesc",
  },
  {
    id: "gamedev", path: "GameDev", title: "Game Development", accentColor: "#f97316", status: "available", area: "graphics", plannedLessons: 8,
    levelKey: "begAdv", levelFallback: "Beginner → Advanced",
    descKey: "trackGameDevDesc", descFallback: "Game loops and fixed timesteps, easing and springs, randomness and Perlin noise, collision detection and the patterns behind fast game code — with interactive figures.",
  },
  {
    id: "math", path: "Math", title: "Math", accentColor: "#14b8a6", status: "available", area: "science", plannedLessons: 7,
    levelKey: "begAdv", levelFallback: "Beginner → Advanced",
    descKey: "trackMathDesc", descFallback: "Mathematics from the ground up: arithmetic, algebra, geometry, trigonometry, linear algebra and calculus, worked by hand — every formula explained, every idea interactive.",
  },
  {
    id: "algorithms", path: "Algorithms", title: "Algorithms & Data Structures", accentColor: "#ca8a04", status: "available", area: "computing", plannedLessons: 24,
    levelKey: "begAdv", levelFallback: "Beginner → Advanced",
    descKey: "trackAlgoDesc", descFallback: "Algorithms and data structures built from scratch in C++: memory and Big-O, recursion, sorting and searching, lists, hash tables, trees, heaps and graphs — every step traced in an interactive figure.",
  },
  {
    id: "vulkan", path: "Vulkan", title: "Vulkan 1.3", accentColor: "#ef4444", status: "available", area: "graphics", plannedLessons: 16,
    levelKey: "advanced", descKey: "trackVulkanDesc",
  },
  {
    id: "ai", path: "AI", title: "Artificial Intelligence", accentColor: "#6366f1", status: "available", area: "computing", plannedLessons: 24,
    levelKey: "begAdv", levelFallback: "Beginner → Advanced",
    descKey: "trackAiDesc", descFallback: "Artificial intelligence from scratch in C++: data and features, regression and gradient descent, classic machine learning, neural networks and backpropagation, deep learning, reinforcement learning and game AI — every formula derived, every model trained by hand.",
  },
  {
    id: "genai", path: "GenerativeAI", title: "Generative AI", accentColor: "#d946ef", status: "available", area: "computing", plannedLessons: 10,
    levelKey: "begAdv", levelFallback: "Beginner → Advanced",
    descKey: "trackGenaiDesc", descFallback: "How AI makes images and text, with real models running in the page: diffusion step by step, Stable Diffusion and its latent space, ComfyUI node by node, a prompt laboratory, your own diffusion model in Python and NumPy, two small GPTs that write token by token, and your own GPT, also in NumPy.",
  },
  {
    id: "physics", path: "Physics", title: "Physics", accentColor: "#0ea5e9", status: "available", area: "science", plannedLessons: 48,
    levelKey: "begAdv", levelFallback: "Beginner → Advanced",
    descKey: "trackPhysicsDesc", descFallback: "Physics from the ground up: motion, forces, energy and momentum, rotation, gravity and orbits, oscillations and waves, fluids and heat, electromagnetism and light, then analytical mechanics, relativity, quantum mechanics, particles and cosmology — every law derived, every idea simulated.",
  },
  {
    id: "chemistry", path: "Chemistry", title: "Chemistry", accentColor: "#84cc16", status: "available", area: "science", plannedLessons: 48,
    levelKey: "begAdv", levelFallback: "Beginner → Advanced",
    descKey: "trackChemistryDesc", descFallback: "Chemistry from the ground up: atoms and the periodic table, bonds and molecules, moles and reactions, gases and solutions, energy and reaction rates, equilibrium, acids and bases — every formula explained, every idea interactive.",
  },
  {
    id: "music", path: "Music", title: "Music", accentColor: "#f43f5e", status: "available", area: "music", plannedLessons: 20,
    levelKey: "begAdv", levelFallback: "Beginner → Advanced",
    descKey: "trackMusicDesc", descFallback: "Music from the ground up: sound and pitch, rhythm and meter, notes and the staff, intervals and scales, chords and harmony, keys and progressions, melody and form — every idea heard, every rule explained.",
  },
];

/** A track's sheet code on the home page and its own page: two letters for its
 *  area, then its place in that area in catalog order (CP-01, GR-03…). */
const AREA_CODE: Record<TrackArea, string> = { computing: "CP", graphics: "GR", science: "SC", music: "MU" };
export function trackCode(info: TrackInfo): string {
  const n = TRACK_CATALOG.filter((x) => x.area === info.area).indexOf(info) + 1;
  return `${AREA_CODE[info.area]}-${String(n).padStart(2, "0")}`;
}
