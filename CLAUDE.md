# From Scratch Lab

Next.js 16 (App Router) + React 19 + Tailwind. Free interactive courses at
<https://fromscratchlab.com>: the home page is the track list, tracks and lessons
sit at the root (`/<track>/<id>`), Portuguese copies under `/pt`. Split on
2026-10-18 from the author's portfolio (gabrielfrc.dev, where it lived under `/learn`;
next.config.ts redirects old `/learn/*` paths). No database.

Commands: `npm run dev`, `npm run build`, `npx tsc --noEmit -p .`, `npx eslint <path>`.
`predev`/`prebuild` regenerate `src/lib/generated/assets.json` from `public/textures`
and `src/lib/generated/chapter-dates.json` (lesson created/updated dates from git, shown in the lesson header;
`npm run dates`; committed, since the deploy's shallow clone has no history).
`npm run check:pt [-- <path word>]` lists the texts without PT, and the keys that stand for two different texts.
`projects/<name>` = complete C++ projects offered for download, same code as the lesson (tests/projects.test.ts compares them: change both);
`projects/diffusion-numpy` and `projects/gpt-numpy` are in Python (one file each, whose pieces are the listings of their lesson);
`scripts/pack-projects.mjs` zips them into `public/downloads` (not committed) in `predev`/`prebuild` (`npm run projects`); `npm run exes` (needs Visual Studio) builds each into `public/downloads/<name>.exe`, which IS committed: run it after changing a project
(a test compares fingerprints in generated/project-exes.json; images of assets/ go inside the .exe, the project code does not change for it); buttons = components/lesson/ProjectDownload.tsx.
`npm test` (tests/, about 20 s) checks the maths behind some figures, compiles C++ and GLSL printed in lessons (needs g++; glslangValidator from the Vulkan SDK), and checks section
addresses, links between lessons and missing PT. A content error found and fixed gets a test there; look for the same concept in the other tracks too.
Record every change with its date at the top of `CHANGELOG.md` (Portuguese, newest first).

## Where things live

```
src/components/home/hero/              beside the home title: HeroFigure = the mountain engraving, whose buttons open the live figures of a deck (Terrain first, or a random one) (frame.tsx =
                                       shared card + useHeroClock; one file per figure; add a figure = one file + one entry in
                                       deck.ts, with the lesson that teaches it, linked under the figure); WebGL figures = GLStage (loads the scene when near) + stages/ (HeroGL + the lesson's *Scene.ts renderer); home/ExperiencesSection.tsx = the one-minute experiences: chaos in front (still frame public/explore/chaos-wide.webp), every other entry of lib/explore/experiences.ts below it by itself
src/app/(en)/layout.tsx, src/app/pt/layout.tsx   the two root layouts (server HTML lang en / pt-BR); the document itself = components/site/RootShell.tsx;
                                       404s: components/site/NotFoundPage (each tree's not-found.tsx + app/global-not-found.tsx for unmatched URLs)
src/app/(en)/page.tsx, src/components/home/ home page = the track list (TracksHome.tsx: cards from the catalog + progress, HomeNav,
                                       HomeFooter, Stars); styles in src/styles/home.css (--hm-* tokens, .home scope)
src/components/nav/                    SiteMenu (phone ☰ sheet, styles in src/styles/sitemenu.css) + siteLinks (BRAND, links, languages)
                                       shared by HomeNav and LearnTopBar; links.ts = outside addresses (GitHub, Ko-fi, author's site)
src/styles/learn.css                   lesson look: re-values the theme.css tokens while a .learn page is shown, syntax colours, figure numbering
src/lib/tracks/progress.ts             reading progress + "last lesson" and its section in localStorage (sidebar, "continue" of the home and track pages: lastLessonHref);
                                       LessonView's savePlace writes it, and history.state.lessonSection for reload / back
src/components/explore/                full-screen experiences, lived before a lesson: /explore/chaos, /explore/random, /explore/deck, /explore/black-hole and /explore/gpu (EN + /pt); <id>/<Id>Experience.tsx = phases and
                                       words, <id>/stage.ts = drawing on canvas (no React; draw.ts = shared light, backdrop, canvas size and pace: a slow computer gets fewer pixels), ExploreBar.tsx = shared top bar, ExploreCard.tsx = the link on the home page and in
                                       the lesson; its picture, public/explore/<id>.webp, is a real frame that LivePicture.tsx swaps for the engine itself under the mouse or in the middle of a touch screen (previews/<Id>Preview.tsx).
                                       Motion goes by elapsed time, never by frame (screens run at 60 to 240 Hz); lib/explore/recording.ts keeps a run of the pendulums, read between samples and back in time (chaos/TimeBar.tsx). A new one = an entry in src/lib/explore/experiences.ts + <id>Text.ts + a preview in LivePicture.tsx +
                                       page.tsx and opengraph-image.tsx in both app trees; /explore lists them all (ExploreIndex.tsx); maths, texts and routes in src/lib/explore, styles src/styles/explore.css
src/lib/gpu/                           one triangle from bytes to pixels, no React: vertexFetch.ts (bytes, stride, offset), raster.ts (clipping, edge functions, coverage), pipeline.ts (Scene → run() = every stage;
                                       its two shaders are the GLSL printed by code.ts: change both). Used by /explore/gpu (components/explore/gpu: stage.ts = t from 0 memory to 6 framebuffer, one drawing file per part;
                                       Panels.tsx = controls and numbers of each stage; styles src/styles/gpu.css) and by the figures of figures/glintro; tests/gpu.test.ts
src/components/study/                  the notebook: StudyButton (in LearnTopBar and HomeNav, whose page is "/") opens StudyPanel = notes, board, timer, saved, all notes + backup; per page, shared by EN/PT;
                                       size dragged by the reader (usePanelSize, DragHandle; full screen; notes + board side by side when wide); board = SheetEditor (tools) + useSheetView (endless paper: pan, zoom);
                                       SaveButton = the bookmark of a track or lesson (saved.ts, by page address); .st-scope on whatever is drawn outside a .learn page gives it the lesson tokens;
                                       rules and storage in src/lib/study (store.ts = localStorage "study:*"), text in src/lib/i18n/study, styles src/styles/study.css
src/app/(en)/[trackPath]/(lesson)/     LessonView.tsx = the ONE reader for every lesson of every track, mounted by layout.tsx
                                       (which 404s any first segment that is not a track); [chapterId]/page.tsx (/<track>/<id>)
                                       only gives metadata + JSON-LD (src/lib/tracks/lessonRoutes.tsx, seo.ts)
src/app/(en)/[trackPath]/(overview)/   page.tsx = /<track>, the track page (components/track/TrackOverview + TrackMap, styles
                                       src/styles/trackPage.css; redirects old ?chapter= links); outside (lesson), so no reader
src/components/brand/                  Mark (the logo; same drawing in src/app/icon.*), TrackGlyph (one drawn icon per track id), TrackArt (its engraving: public/home/<id>.webp, ink on white; tint + home order in src/lib/tracks/art.ts; a new track needs both and trackShort_<id> in i18n/home), ThemeIcon
src/styles/lessonChrome.css, lessonBody.css   lesson top bar + sidebar, and the inside of lessons (plates, numbered sections, figure frames)
src/app/pt/                            Portuguese copies with their own URLs (/pt, /pt/<track>/<id>): thin files
                                       reusing the English pages with lang "pt"; LanguageProvider reads the /pt prefix
src/lib/tracks/urls.ts                 SITE_URL, homeHref/trackHref/chapterHref(…, lang), pathInLang — build every URL with these;
                                       in client components get the page's language with useUrlLang() (src/lib/i18n/useUrlLang.ts)
src/lib/tracks/seoText.ts              per-track search wording ("OpenGL Tutorial" / "Tutorial de OpenGL") for titles
src/app/sitemap.ts, src/app/robots.ts  EN + PT pages (hreflang) and the API reference, for search engines
src/lib/og/                            link-preview images: card.tsx draws (fonts in src/assets/fonts), cards.tsx = text per page;
                                       each route's opengraph-image.tsx only picks a card (a new route with its own openGraph needs one)
src/lib/search/                        the site search: index.ts builds /search-index.json (tracks, lessons + their sections read from the source by sections.ts,
                                       experiences, simulators, reference), match.ts ranks it; the box = components/nav/SiteSearch.tsx (tests/search.test.ts)
src/lib/simulators/                    /simulators + /simulators/<id> (EN + /pt): catalog.ts = THE list (id in the URL, text EN/PT,
                                       lesson it comes from), text.ts (page words), seo.ts, routes.tsx (shared by app/(en)/simulators and
                                       app/pt/simulators); the figures each page mounts: components/simulators/widgets.tsx (add a
                                       simulator = one catalog entry + one widgets entry); styles src/styles/simulators.css
src/app/(en)/[trackPath]/reference/    function reference pages (/OpenGL/reference, English only) (src/lib/reference; one file per category in reference/opengl;
                                       family pages glUniform* etc. = entries with `family`; `diagram: "<id>"` → components/reference/diagrams)
src/lib/tracks/catalog.ts              THE list of tracks: id, route path, title, color, status, level/description keys
src/lib/tracks/index.ts                registry: joins catalog entries with each track's chapter list (getTrack)
src/lib/tracks/types.ts                Track / Chapter types
src/lib/tracks/tx.ts                   tx(t, key, englishFallback) — the only translation helper to use
src/lib/tracks/<track>/index.tsx       exports `<track>Chapters: Chapter[]` (id, section, title, minRead, load) — metadata + lazy loaders
src/lib/tracks/<track>/chapters/*.tsx  lesson content, one module per chapter (or small group)
src/lib/tracks/<track>/presets/        shader sources used by the lessons (opengl, glsl)
src/lib/i18n/                          UI strings (en/pt/zh/es) + lessons.ts (loads lesson/widget text on demand)
src/lib/tracks/<track>/i18n/<lang>/    lesson translations, one file per chapter module + _track.ts (titles, sections)
src/components/lesson/i18n/<lang>/     widget translations, one file per figures/ topic folder
src/lib/tracks/decimals.ts             decimal comma of plain-number table cells in PT (LessonTable applies it; `versions` = the numbers are versions); write such cells once, with a dot; cells with words go through tx
src/lib/tracks/texLocal.ts, texWords.ts   the TeX of every formula on a PT page: decimal commas, `;` in lists and the EN → PT words of its \text{…} (Tex.tsx applies it through useTex);
                                       write formulas once, in English notation; a new phrase inside \text goes in texWords.ts (tests/tex.test.ts lists what is missing), a word with a different meaning in one lesson through tx
src/components/lesson/kit/localNumbers.ts   the same for the text of figures: FigureShell, Lab and LiveFormula rewrite "0.5" as "0,5" on PT pages (decimalText in decimals.ts; data-code = leave this text alone); useGrouped = whole numbers in threes
src/components/lesson/LessonComponents.tsx   CodeBlock, Callout, H2, H3, IC, LessonTable, MathBlock, diagrams
src/components/lesson/ChapterContent.tsx   renders the open chapter (React.lazy + Suspense), preloads the next one
src/components/lesson/Prose.tsx        Article, Lead, KeyIdeas — chapter page wrappers
src/components/lesson/look.tsx         "clean look" of every lesson: wide stage, text as wide as figures (learn.css .lesson-wide, --prose-w;
                                       wide blocks carry data-figure/data-wide); info/tip Callouts = chip + popover, warn = always-open card;
                                       long code folds; h2 folds its section; code names in prose become <IC> (proseCode.tsx)
src/components/lesson/ReportLink.tsx   "report an error" button + ReportDialog.tsx (the form) → POST src/app/api/report/route.ts → a GitHub issue
                                       (src/lib/report/; needs GITHUB_REPORT_TOKEN in the environment, without it the form offers GitHub's page); under every lesson, its right rail and every simulator
src/components/lesson/headingId.ts     ids of the h2/h3 sections: always from the English heading (tx.ts remembers it), so #links work in every language
src/components/lesson/Tex.tsx          Equation (KaTeX); \sym{id}{…} links a symbol to its "where" line and colours it (ids in "where" get auto colours; \sym{a b}{…} = several groups); `words` = "in words" toggle
src/components/lesson/texRender.ts      TeX → HTML with KaTeX (macros, colours, valid MathML for screen readers), no React, so tests render every formula with it
src/components/lesson/Derivation.tsx   step-by-step derivation (lines + reasons, Transport bar); LiveFormula.tsx: formula with sliders, numbers plugged in live
src/components/lesson/texLink.ts       autoLink: finds each "where" symbol inside the formula and adds the \sym links itself (cards with a hand-written \sym are left alone)
src/components/lesson/texMatrix.ts     bmatrix + linkedProduct (A·B = C with row/column-linked \sym ids); MatrixProduct.tsx: product filled entry by entry
src/components/lesson/kit/             widget INFRASTRUCTURE (no lesson content):
  figure.tsx      SVG figure blocks (Figure, Slider, plot, useDrag, useRaf, useVisible…)
  FigureShell.tsx the frame of EVERY widget: phone pinning, fullscreen, touch hints (styles in src/styles/figure.css)
  media.ts        useMediaQuery + PHONE / STACKED / TOUCH queries
  vec3.ts         the only 3D vector math (Vec3, add, cross, norm, rotY…)
  scene3d.tsx     SVG 3D: projector, orbit controls, boxFaces/frontFacing, lookAt
  svg.tsx, Stepper.tsx, protoTexture.tsx (Arrow/Label, step animations, textured quads)
  Transport.tsx   playback bar under an animated drawing (big ▶/❚❚, ⟲ ⏮ ⏭, readout); part of the stage, not the controls
  practice/       study-app practice rounds: Practice.tsx (10 questions, progress bar, celebration / wrong-answer sheet,
                  summary, review of mistakes, best score in localStorage), ChoiceButtons.tsx, sounds.ts (chime/bonk);
                  styles in src/styles/practice.css; a widget gives make/prompt/stage/solution; model: figures/music/NoteQuizFigure
  shareLink.tsx   a figure's settings in a link (?<id>=…, read once on load, "share these settings" button, packNumbers);
                  models: figures/gamedev/PlatformerFigure + platformerLink.ts (?jump=…), figures/basis + basisLink.ts (?matrix=…), figures/physics/physicsLinks.ts, figures/gamedev/collisionLinks.ts; the id and format live in sent links;
                  liveSettings.ts: those settings also survive EN↔PT and go in error reports; cppFloat.ts: numbers in C++ a figure generates (never the rounded ones on screen)
  lab/Lab.tsx     a figure's full-screen guided "lab": steps with self-ticking goals, hints, quizzes, insights, closing recap
                  (styles in src/styles/lab.css); lab/useLab.ts: ?lab=<id> URL + back button + saved progress; model: figures/markov/
  gl/GLView.tsx   WebGL2 host: context, resize, look/orbit, context loss; useAnimationTime
  gl/GLFallback.tsx  what a WebGL figure shows when it cannot draw (no WebGL2, context lost, error), EN/PT, with "try again"
  gl/gl.ts, gl/glx.ts, gl/context.ts   mat4, shaders, meshes, render targets, context release
  audio/          Web Audio: context.ts (one AudioContext + master volume; call startAudio() in the click handler),
                  notes.ts (MIDI ↔ Hz, names), piano.ts (Salamander samples in public/sounds/piano, lazy),
                  synth.ts (oscillator + ADSR, live setFreq/setLevel), PianoKeyboard.tsx, VolumeSlider.tsx,
                  useVoices (silences a widget off screen)
src/components/lesson/figures/         the widgets themselves, grouped by topic folder
src/components/lesson/figures/genai/   Generative AI figures: model.ts runs the trained networks of public/models (diffusion-16.bin = weights.bin of
                                       projects/diffusion-numpy; latent-map.bin and prompt-lab.bin = scripts/models/*.py; composition.bin = composition_model.py run with NumPy 2.3.5, two objects per image, read by composition.ts, tests/composition.test.ts); retraining one changes the numbers
                                       quoted in the lessons (tests/genai.test.ts checks them); llm.ts runs the two small GPTs (llm-pt.bin, llm-en.bin =
                                       scripts/models/llm_model.py: tokenizer, forward with a key/value cache, sampling), llmParts.tsx = their shared pieces,
                                       llmTexts.ts = the texts the lessons quote numbers about (tests/llm.test.ts); gptNumpy.ts runs the gpt.bin of projects/gpt-numpy
                                       (the lesson build-a-gpt; site copies public/models/gpt-numpy-*.bin; retraining = new numbers in that lesson and tests/llm.test.ts)
src/components/lesson/figures/music/harmony.ts   the maths of modes, chords, keys, voice leading and melody roles (no JSX: tests/music.test.ts checks it and the numbers the lessons quote)
src/components/lesson/glsl/            ShaderPlayground + GLSL figures
src/components/lesson/DocsLayout.tsx, LearnTopBar.tsx, src/components/sidebar/LessonSidebar.tsx   shared lesson layout (slim top bar with breadcrumbs, height --nav-h)
```

Sidebar, prev/next, numbering, progress and section headers are all generated
from the `chapters` array — never hand-write them.

## Adding or editing a lesson

- Edit only the chapter module you need; don't load a whole track.
- New chapter: create `src/lib/tracks/<track>/chapters/<id>.tsx` exporting
  `XxxContent({ t }: { t: TrackTranslations })`, then add one line to the
  track's `index.tsx` with `load: () => import("./chapters/<id>").then((m) => m.XxxContent)`.
  Never import chapter modules statically — that pulls every lesson into every page.
  Model to copy: `src/lib/tracks/gamedev/`.
- New track: add it to `catalog.ts`, create `<track>/index.tsx`, register it in `tracks/index.ts`.
- All prose goes through `tx(t, "<prefix>_<key>", "English text")` from
  `@/lib/tracks/tx` — don't redefine `tx` locally.
- Keep URLs stable: chapter `id` and the registry key form the route.
- Chapter modules are `"use client"` (they use interactive components).
- English lives only in the `tx` fallbacks. Translations: add the key to the
  matching `i18n/<lang>/<chapter-module>.ts` (widgets: `components/lesson/i18n/<lang>/<topic>.ts`).
  Key prefixes must be unique in the track and across all widgets (one dictionary: the last text wins).
  A missing key simply shows English. `useLessonText` loads only the open track's file set.

## Widget rules

- Every widget's outer frame is `<FigureShell>` (kit `Figure` already uses it); never hand-write the
  `my-6 rounded-xl …` card. Its first child is the title bar and that bar's first `<span>` is the title:
  learn.css numbers it automatically ("fig. 3.2 — title"), so keep that order.
- Use theme tokens (`var(--primary)`, `var(--card)`, `var(--text-muted)`…) for chrome; literal colours only for data
  (axes, points, curves), which stay the same in both themes. It finds the drawing itself; mark keyboard/mouse-only hint text with
  `data-mouse-only` (and a `data-touch-only` alternative if there is one).
- Animated widgets pause off screen: `const vis = useVisible<HTMLElement>()`, `useAnimationTime(playing && vis.on)`, `<figure ref={vis.ref}>`.
- A widget with a lab: `const lab = useLab("<track>-<topic>")` (stable id: it is in URLs and storage), `<LabButton lab={lab}>`
  in the `Figure` head (`fullscreen={false}`), `<Lab lab={lab} recap={[…]}>` rendered beside it with the same stage; the drawing component owns its own `useDrag`, since it is mounted twice while the lab is open.
- WebGL widgets render through `GLView`; a widget that creates its own context must call `claimContext`/`releaseContext` (kit/gl/context.ts).
- `boxFaces` faces wind CCW from outside (it fixes left-handed axes itself); `frontFacing` relies on that.

## Conventions

- Lessons must explain every formula term, step and constant (user preference).
- Preserve the existing visual design; no cosmetic changes unless asked.
- Match the surrounding code style: section comments `// ── Title ───`, English
  code comments, CSS variables such as `var(--text-muted)` for colors.
- Keep files small with a single responsibility; split instead of growing past ~600 lines.

- Look (2026-12-29): DM Sans + DM Mono (Fraunces italic only in the home title), warm paper / charcoal, one orange; labels in bold sentence case, no uppercase or condensed type. Tokens: home.css (--hm-*), learn.css, search.css, sitemenu.css.

## Still to do (agreed, one small step at a time)

- Translations: PT is complete (the Algorithms track, the last one, on 2026-12-28), and `npm test` fails if a text lacks it. ES/ZH exist only for OpenGL and GLSL lessons; no ES/ZH widget text yet.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
