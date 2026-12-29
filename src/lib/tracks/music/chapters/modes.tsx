"use client";

// Scales: the modes and the pentatonics. The major scale started on each of its
// degrees; the two ways to compare modes (same notes, same home); one lowered
// degree at a time from Lydian to Locrian; signature p = r − f on the line of
// fifths; how to make a mode sound like itself; five notes out of seven (no
// half steps, no tritone), the blue note.

import { H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { Derivation } from "@/components/lesson/Derivation";
import { LiveFormula } from "@/components/lesson/LiveFormula";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { ForInstrument } from "@/components/lesson/kit/audio/useInstrument";
import { MODES, fifth, nameOf } from "@/components/lesson/figures/music/harmony";
import { modeName } from "@/components/lesson/figures/music/modeNames";
import { MusicModesFigure } from "@/components/lesson/figures/music/ModesFigure";
import { MusicPentatonicFigure } from "@/components/lesson/figures/music/PentatonicFigure";
import { MusicModeQuizFigure } from "@/components/lesson/figures/music/ModeQuizFigure";
import { modeSignNumbers } from "../live/harmony";

const r = String.raw;

export function ModesContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "musMod_intro",
          "The white keys gave a major scale from C and a minor scale from A. What about the other five starting points? Each gives a scale with its own colour: one is the sound of flamenco, another of a great deal of rock, folk and northeastern Brazilian music. These are the modes. Then we go the other way and take notes out: with only five left you get the pentatonic scale, the one in which it is hard to play a wrong note.")}
      </Lead>

      <Goals t={t} id="musMod" items={[
        "Name the seven modes and build each one by starting the major scale on a different degree.",
        "Compare modes on the same home note, and say which single degree gives each its colour.",
        "Order the modes from bright to dark and explain why each step lowers one degree.",
        "Find the notes and the signature of any mode with p = r − f.",
        "Make a mode sound like itself instead of like its major key.",
        "Build the major and minor pentatonic scales and the blues scale, and improvise with them.",
      ]} />

      <H2>{tx(t, "musMod_seven", "Seven starting points")}</H2>
      <p>
        {tx(t, "musMod_sevenBody",
          "Take the white keys and start on each one in turn, always playing up to its octave. The keys are the same, but the half steps E–F and B–C fall in a different place each time, so the pattern of steps is different, and so are the distances from the home note. The seven patterns have Greek names, given to them by medieval and Renaissance theorists. Two of them you already know: Ionian is the major scale, and Aeolian is the natural minor.")}
      </p>
      <LessonTable
        headers={[tx(t, "musMod_tMode", "Mode"), tx(t, "musMod_tStart", "White keys from"), tx(t, "musMod_tSteps", "Steps"), tx(t, "musMod_tColour", "Its colour"), tx(t, "musMod_tHeard", "Where you hear it")]}
        rows={[
          [modeName(t, "ionian"), "C", "2 2 1 2 2 2 1", tx(t, "musMod_cIon", "the major scale"), tx(t, "musMod_hIon", "most songs in a major key")],
          [modeName(t, "dorian"), "D", "2 1 2 2 2 1 2", tx(t, "musMod_cDor", "minor with a major 6th"), tx(t, "musMod_hDor", "\"Scarborough Fair\", \"So What\" (Miles Davis)")],
          [modeName(t, "phrygian"), "E", "1 2 2 2 1 2 2", tx(t, "musMod_cPhr", "minor with a minor 2nd"), tx(t, "musMod_hPhr", "flamenco, metal")],
          [modeName(t, "lydian"), "F", "2 2 2 1 2 2 1", tx(t, "musMod_cLyd", "major with an augmented 4th"), tx(t, "musMod_hLyd", "film scores, when something is full of wonder")],
          [modeName(t, "mixolydian"), "G", "2 2 1 2 2 1 2", tx(t, "musMod_cMix", "major with a minor 7th"), tx(t, "musMod_hMix", "\"Norwegian Wood\" (The Beatles), rock, baião")],
          [modeName(t, "aeolian"), "A", "2 1 2 2 1 2 2", tx(t, "musMod_cAeo", "the natural minor"), tx(t, "musMod_hAeo", "most songs in a minor key")],
          [modeName(t, "locrian"), "B", "1 2 2 1 2 2 2", tx(t, "musMod_cLoc", "minor with a minor 2nd and a diminished 5th"), tx(t, "musMod_hLoc", "rare: without a perfect 5th, home never feels stable")],
        ]}
      />

      <H2>{tx(t, "musMod_colour", "One home, seven colours")}</H2>
      <p>
        {tx(t, "musMod_colourBody",
          "Thinking of D Dorian as \"C major from D\" is the quickest way to find its notes, but it hides its sound, because the ear measures everything from home. To hear the colour, keep the home note and change the mode. The three modes with a major third (Ionian, Lydian, Mixolydian) sound like relatives of the major scale; the other four, with a minor third, like relatives of the minor. Within each family, one degree makes the difference.")}
      </p>

      <MusicModesFigure t={t} />

      <H3>{tx(t, "musMod_ladder", "From bright to dark, one note at a time")}</H3>
      <p>
        {tx(t, "musMod_ladderBody",
          "In the order Lydian, Ionian, Mixolydian, Dorian, Aeolian, Phrygian, Locrian, each mode is the one before with a single degree lowered by a half step. The line of fifths explains why. A mode is always seven neighbours on that line, and moving the frame one place to the left drops the note at its right end and takes in a new one at the left. The new note is seven fifths below the dropped one, which is the same letter a half step lower (chapter 16 used the same jump of seven).")}
      </p>
      <Derivation t={t} label={tx(t, "musMod_dSig", "The major key behind any mode")}
        steps={[
          { tex: r`\text{${tx(t, "musMod_dMajor", "major key")}}\ p:\ q = p - 1,\ \ldots,\ p + 5`, why: tx(t, "musMod_d0", "a major key is seven neighbours on the line of fifths, with its tonic at p (chapter 15)") },
          { tex: r`r = p + f`, why: tx(t, "musMod_d1", "the mode's home r is a degree of that key, and f says how many fifths above the major tonic that degree sits: 0 for degree 1, 2 for degree 2 (C → G → D), 4 for degree 3, −1 for degree 4, 1, 3 and 5 for degrees 5, 6 and 7") },
          { tex: r`p = r - f`, why: tx(t, "musMod_d2", "turned round: from the home note and the mode, the major key with the same notes. Its number is also the signature, p sharps, or −p flats") },
          { tex: r`\text{${tx(t, "musMod_dEx", "E Dorian")}}:\ p = 4 - 2 = 2`, why: tx(t, "musMod_d3", "E is at place 4 and Dorian has f = 2: two sharps, the notes of D major. Check: D is a whole step below E, as degree 1 is below degree 2") },
        ]} />
      <LiveFormula label={tx(t, "musMod_live", "Try it: the signature of any mode")}
        tex={r`p = r - f`}
        vars={[
          { id: "r", label: tx(t, "musMod_liveR", "home (r)"), min: -2, max: 5, step: 1, value: 4, fmt: v => nameOf(fifth(v)) },
          { id: "m", label: tx(t, "musMod_liveM", "mode"), min: 0, max: 6, step: 1, value: 1, fmt: v => modeName(t, MODES[v].id) },
        ]}
        compute={modeSignNumbers(t)}
        where={[
          [r`p`, tx(t, "musMod_wp", "the major key with the same notes, as a place on the line of fifths; also the number of sharps (negative: flats)")],
          [r`r`, tx(t, "musMod_wr", "the mode's home note on the line of fifths: C 0, G 1, D 2, A 3, E 4, F −1…")],
          [r`f`, tx(t, "musMod_wf", "the mode's place in its major key: Lydian −1, Ionian 0, Mixolydian 1, Dorian 2, Aeolian 3, Phrygian 4, Locrian 5")],
        ]}
        note={tx(t, "musMod_liveNote", "Keep the home and change the mode: the larger f is, the more flats and the darker the mode. The order of f is the order of brightness.")} />

      <H3>{tx(t, "musMod_home", "How to keep the mode from slipping away")}</H3>
      <p>
        {tx(t, "musMod_homeBody",
          "Play the white keys from D for a while and the ear may still decide that home is C, because C major is so familiar. A mode only exists if the music keeps insisting on its home. Three habits do it. Hold or repeat the home note in the bass. Start and end phrases on it. And use the degree that gives the mode its colour, B in D Dorian or F♯ in C Lydian, since that is the note that tells it apart from plain minor or major. In written music, D Dorian may appear with no signature, or with the one flat of D minor and a natural before each B.")}
      </p>

      <H2>{tx(t, "musMod_penta", "Five notes: the pentatonic scale")}</H2>
      <p>
        {tx(t, "musMod_pentaBody",
          "Now remove notes. In the major scale the tense spots are the two half steps, 3–4 and 7–8. Remove degrees 4 and 7 and both are gone. So is the scale's only tritone, which was exactly the interval between 4 and 7. What is left, 1 2 3 5 6, is the major pentatonic scale (from the Greek pente, five). In C: C D E G A. Started from its last note it is the minor pentatonic, A C D E G, just as the minor scale comes from the major. Scales of five notes like these turn up in the music of China, West Africa, the Andes, Scotland and many other places.")}
      </p>
      <Equation label={tx(t, "musMod_eqPenta", "The five-note scales, in half steps from the tonic")}
        where={[
          [r`P`, tx(t, "musMod_wP", "major pentatonic: degrees 1 2 3 5 6 of the major scale")],
          [r`p_m`, tx(t, "musMod_wPm", "minor pentatonic: degrees 1 3 4 5 7 of the natural minor")],
          [r`b`, tx(t, "musMod_wB", "blues scale: the minor pentatonic plus the blue note, 6 half steps above the tonic")],
        ]}
        words={tx(t, "musMod_eqPentaWords", "In the two pentatonics every step is 2 or 3 half steps, never 1. The blues scale puts two half steps back in the middle, on purpose.")}>
        {r`\begin{aligned} P &= (0,\ 2,\ 4,\ 7,\ 9) \\ p_m &= (0,\ 3,\ 5,\ 7,\ 10) \\ b &= (0,\ 3,\ 5,\ \amber{6},\ 7,\ 10) \end{aligned}`}
      </Equation>
      <p>
        {tx(t, "musMod_pentaLine",
          "On the line of fifths the pentatonic is five neighbours: C G D A E. The black keys are five neighbours too (F♯ C♯ G♯ D♯ A♯), and that is why playing only black keys always sounds good: it is the F♯ major pentatonic, the promise of chapter 10 kept. The melody of \"Amazing Grace\" uses only these five degrees.")}
      </p>

      <MusicPentatonicFigure t={t} />

      <p>
        {tx(t, "musMod_blues",
          "The blues scale adds one note to the minor pentatonic, a diminished fifth above the tonic: E♭ in A. It clashes with both of its neighbours, and players slide through it on the way to one of them. The riff of \"Smoke on the Water\" is built from this scale. Singers and guitarists also bend notes to pitches between the keys, somewhere between the minor and the major third, which a piano can only suggest by playing the two close together.")}
      </p>

      <ForInstrument only="piano">
        <H3>{tx(t, "musMod_pnTitle", "Start on the black keys")}</H3>
        <p>
          {tx(t, "musMod_pnBody",
            "For a first improvisation, use only black keys. With F♯ as home the sound is major; with D♯ as home it is minor. Let the left hand repeat the home note and one a fifth above it, and let the right hand wander, with short phrases and pauses. Then move to white keys: A C D E G with A in the left hand.")}
        </p>
      </ForInstrument>
      <ForInstrument only="guitar">
        <H3>{tx(t, "musMod_gtTitle", "The box every guitarist learns first")}</H3>
        <p>
          {tx(t, "musMod_gtBody",
            "The minor pentatonic is two notes per string. With the tonic on the low E string at fret r: frets r and r + 3 on the low E, r and r + 2 on the A, D and G strings, r and r + 3 on the B and high E strings. At r = 5 it is A minor pentatonic. The blue note is at r + 1 on the A string and r + 3 on the G string. Slide the box and you change key; nothing else changes.")}
        </p>
      </ForInstrument>

      <H2>{tx(t, "musMod_pract", "Practice")}</H2>
      <p>
        {tx(t, "musMod_practBody",
          "Learn the modes in two families. Start from major and listen for the raised 4th or the lowered 7th; then start from minor and listen for the major 6th or the minor 2nd. On paper, practise finding the major key behind a mode, which is what gives you its signature.")}
      </p>
      <MusicModeQuizFigure t={t} />

      <p>
        {tx(t, "musMod_next",
          "So far, notes have come one after another. The last chapter hinted at a \"home chord\" made of the tonic, third and fifth. The next section starts there: it stacks notes and listens to them together, and that is harmony.")}
      </p>

      <KeyIdeas t={t} id="musMod" items={[
        "A mode is the major scale started from another degree: same notes, another home, another pattern of steps.",
        "Ionian, Lydian and Mixolydian have a major third; Dorian, Aeolian, Phrygian and Locrian a minor one. One degree gives each its colour: ♯4 Lydian, ♭7 Mixolydian, major 6 Dorian, ♭2 Phrygian.",
        "From Lydian to Locrian each mode lowers one more degree by a half step: the frame of seven neighbours slides left on the line of fifths.",
        "The mode on home r has the notes and the signature of the major key p = r − f.",
        "A mode needs its home to be insisted on, in the bass and at the ends of phrases, or the ear returns to the major key.",
        "The major pentatonic is 1 2 3 5 6 (no 4, no 7): no half steps and no tritone. Its relative is the minor pentatonic, and the blues scale adds the ♭5 as a note to pass through.",
      ]} />
    </Article>
  );
}
