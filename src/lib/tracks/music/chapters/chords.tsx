"use client";

// Harmony: chords. Thirds stacked on a root; the four triads as 4+3, 3+4, 3+3,
// 4+4; why major and minor sound stable (4:5:6 and 10:12:15) and the other two
// do not; inversions and slash symbols; seventh chords and the tritone inside
// the dominant seventh; reading chord symbols and stacked notes.

import { H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { Derivation } from "@/components/lesson/Derivation";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { ForInstrument } from "@/components/lesson/kit/audio/useInstrument";
import { chordName } from "@/components/lesson/figures/music/chordNames";
import { MusicChordBuilderFigure } from "@/components/lesson/figures/music/ChordBuilderFigure";
import { MusicChordQuizFigure } from "@/components/lesson/figures/music/ChordQuizFigure";

const r = String.raw;

export function ChordsContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "musChd_intro",
          "Play C, E and G together. Three notes, and yet you hear one thing: a C major chord. Lower the middle one by a single half step and the whole chord turns darker. This chapter shows how chords are built, by stacking thirds, why some sound settled and others restless, and how to read the symbols (Am, G7, C/E) written above the words of almost every songbook.")}
      </Lead>

      <Goals t={t} id="musChd" items={[
        "Build a triad by stacking two thirds on a root, and name its root, third and fifth.",
        "Tell the four triads apart: major 4 + 3, minor 3 + 4, diminished 3 + 3, augmented 4 + 4.",
        "Explain with frequency ratios why the major chord sounds so stable.",
        "Recognise a chord in any inversion and write it with a slash.",
        "Build the common seventh chords and find the tritone inside the dominant seventh.",
        "Read chord symbols, and recognise the main qualities by ear.",
      ]} />

      <H2>{tx(t, "musChd_stack", "Stacking thirds")}</H2>
      <p>
        {tx(t, "musChd_stackBody",
          "A chord is three or more different notes heard together. The basic chord has three and is called a triad. Start from any note, the root. Skip a letter and take the next one, then do it again: C (skip D) E (skip F) G. The second note is a third above the root and is called the third of the chord; the last is a fifth above it and is called the fifth. On the staff a triad is easy to spot, because its notes sit on three neighbouring lines or in three neighbouring spaces.")}
      </p>
      <p>
        {tx(t, "musChd_four",
          "Chapter 14 showed that a third can be major (4 half steps) or minor (3). A triad has two thirds, one on top of the other, so there are 2 × 2 = 4 kinds.")}
      </p>
      <LessonTable
        headers={[tx(t, "musChd_tTriad", "Triad"), tx(t, "musChd_tThirds", "Thirds, from below"), tx(t, "musChd_tSizes", "From the root"), tx(t, "musChd_tOnC", "On C"), tx(t, "musChd_tSymbol", "Symbol"), tx(t, "musChd_tSound", "Sound")]}
        rows={[
          [chordName(t, "maj"), "4 + 3", "0 4 7", "C E G", "C", tx(t, "musChd_sMaj", "bright, settled")],
          [chordName(t, "min"), "3 + 4", "0 3 7", "C E♭ G", "Cm", tx(t, "musChd_sMin", "darker, settled")],
          [chordName(t, "dim"), "3 + 3", "0 3 6", "C E♭ G♭", tx(t, "musChd_symDim", "C° (or Cdim)"), tx(t, "musChd_sDim", "tense, wants to move")],
          [chordName(t, "aug"), "4 + 4", "0 4 8", "C E G♯", tx(t, "musChd_symAug", "C+ (or Caug)"), tx(t, "musChd_sAug", "floating, undecided")],
        ]}
      />
      <p>
        {tx(t, "musChd_twins",
          "Major and minor add up to the same 7 half steps, a perfect fifth. They share their outer notes, and only the third moves. That one half step is the whole difference between C and Cm.")}
      </p>

      <MusicChordBuilderFigure t={t} />

      <H2>{tx(t, "musChd_why", "Why the major chord sounds settled")}</H2>
      <p>
        {tx(t, "musChd_whyBody",
          "Chapter 3 showed that a musical note already contains a series of harmonics, with frequencies 1, 2, 3, 4, 5, 6… times the lowest. Look at numbers 4, 5 and 6: they form a major chord. In a pure major chord the three frequencies fit together as small whole numbers, as if they were all harmonics of one deeper note.")}
      </p>
      <Derivation t={t} label={tx(t, "musChd_dRatio", "The triads as frequency ratios")}
        steps={[
          { tex: r`\frac{5}{4} \times \frac{6}{5} = \frac{6}{4} = \frac{3}{2}`, why: tx(t, "musChd_d0", "a pure major third is the ratio 5/4 and a pure minor third 6/5; stacking intervals multiplies ratios, and together they make a pure fifth, 3/2") },
          { tex: r`\text{${tx(t, "musChd_dMaj", "major")}}:\ 1 : \tfrac{5}{4} : \tfrac{3}{2} \;=\; \amber{4 : 5 : 6}`, why: tx(t, "musChd_d1", "root, third and fifth, multiplied by 4 to clear the fractions: harmonics 4, 5 and 6 of a note two octaves below the root") },
          { tex: r`\text{${tx(t, "musChd_dMin", "minor")}}:\ 1 : \tfrac{6}{5} : \tfrac{3}{2} \;=\; 10 : 12 : 15`, why: tx(t, "musChd_d2", "with the minor third below, the smallest whole numbers are 10, 12 and 15 (multiply by 10). Each pair is still simple, but the three together are less so") },
          { tex: r`2^{4/12} = 1.2599 \approx \tfrac{5}{4}, \qquad 2^{7/12} = 1.4983 \approx \tfrac{3}{2}`, why: tx(t, "musChd_d3", "on a real piano the notes are equal-tempered (chapter 13), so the ratios are only close: the major third is 14 cents wide, the fifth 2 cents narrow. The ear accepts them") },
        ]} />
      <p>
        {tx(t, "musChd_restless",
          "The other two triads have no perfect fifth to lean on. The diminished chord has a tritone between its outer notes, 6 half steps. The augmented chord splits the octave into three equal parts, 4 + 4 + 4 = 12, so no note stands out as the root. Both are useful for exactly that reason: they make the listener want the next chord. How much of our sense of consonance comes from these ratios and how much from habit is still debated, but the difference between settled and restless chords is what harmony works with.")}
      </p>

      <H2>{tx(t, "musChd_inv", "The same chord upside down")}</H2>
      <p>
        {tx(t, "musChd_invBody",
          "A chord keeps its name when its notes change octave. If the lowest note is the root, the chord is in root position. Move the root up an octave and the third is at the bottom: first inversion. Move the third up as well and the fifth is at the bottom: second inversion. The sound changes a little, lighter in the first, less stable in the second, but the root is still the root. Songbooks write the lowest note after a slash: C/E means a C chord with E in the bass.")}
      </p>
      <Equation label={tx(t, "musChd_eqInv", "The gaps in each position of a major triad")}
        where={[
          [r`4,\ 3`, tx(t, "musChd_wThirds", "the major and the minor third of the chord")],
          [r`5`, tx(t, "musChd_wFourth", "the perfect fourth from the fifth up to the root's octave: 12 − 7")],
        ]}
        words={tx(t, "musChd_eqInvWords", "The three gaps 4, 3 and 5 go round in a circle and always add up to an octave; an inversion shows two of them. The note above the 5 is the root.")}>
        {r`\underbrace{4,\ 3}_{\text{C E G}},\ 5 \qquad 4,\ \underbrace{3,\ 5}_{\text{E G C}} \qquad \underbrace{5,\ 4}_{\text{G C E}},\ 3 \qquad 4 + 3 + 5 = 12`}
      </Equation>
      <p>
        {tx(t, "musChd_findRoot",
          "This gives a quick way to read a chord on the staff. If its notes are all on lines or all in spaces, the lowest is the root. If two neighbouring notes are a fourth apart, the upper one of those two is the root.")}
      </p>

      <H2>{tx(t, "musChd_sev", "A third third: seventh chords")}</H2>
      <p>
        {tx(t, "musChd_sevBody",
          "Stack one more third and the new note is a seventh above the root. Seventh chords are richer and usually a little less settled than triads. Five of them cover most music.")}
      </p>
      <LessonTable
        headers={[tx(t, "musChd_tChord", "Chord"), tx(t, "musChd_tMade", "Triad + seventh"), tx(t, "musChd_tSizes", "From the root"), tx(t, "musChd_tOnC", "On C"), tx(t, "musChd_tSymbol", "Symbol"), tx(t, "musChd_tWhere", "Where it lives")]}
        rows={[
          [chordName(t, "maj7"), tx(t, "musChd_m1", "major + major 7th"), "0 4 7 11", "C E G B", tx(t, "musChd_sy1", "Cmaj7 (C7M in Brazil)"), tx(t, "musChd_w1", "bossa nova, jazz, soft pop")],
          [chordName(t, "dom7"), tx(t, "musChd_m2", "major + minor 7th"), "0 4 7 10", "C E G B♭", "C7", tx(t, "musChd_w2", "blues, and before a return home")],
          [chordName(t, "min7"), tx(t, "musChd_m3", "minor + minor 7th"), "0 3 7 10", "C E♭ G B♭", "Cm7", tx(t, "musChd_w3", "jazz, soul, funk")],
          [chordName(t, "hdim7"), tx(t, "musChd_m4", "diminished + minor 7th"), "0 3 6 10", "C E♭ G♭ B♭", tx(t, "musChd_sy4", "Cm7♭5 (or Cø)"), tx(t, "musChd_w4", "minor keys, on degree 2")],
          [chordName(t, "dim7"), tx(t, "musChd_m5", "diminished + diminished 7th"), "0 3 6 9", "C E♭ G♭ B♭♭", tx(t, "musChd_sy5", "C°7 (or Cdim7)"), tx(t, "musChd_w5", "suspense, passing between chords")],
        ]}
      />
      <H3>{tx(t, "musChd_dom", "The tritone inside G7")}</H3>
      <p>
        {tx(t, "musChd_domBody",
          "The dominant seventh deserves a closer look, because so much music turns on it. G7 is G B D F. Between B and F there is a tritone, the restless interval of chapter 14. In C major, B is the leading tone, a half step below C, and F is degree 4, a half step above E. If B rises to C and F falls to E, the tritone closes in on a third, C–E, the heart of the C chord. Play G7 and then C, and you hear a question and its answer. The next chapter builds on this.")}
      </p>
      <p>
        {tx(t, "musChd_symbols",
          "A chord symbol, then, has up to four parts: the root (a letter with its sign), the quality (nothing for major, m, ° or +), the seventh if there is one (7 or maj7), and the bass after a slash if it is not the root. F♯m7/E is the chord F♯ A C♯ E with E at the bottom. The letters are the same in every language: in Brazil this way of writing chords is called cifra.")}
      </p>

      <ForInstrument only="piano">
        <H3>{tx(t, "musChd_pnTitle", "Chords under the hand")}</H3>
        <p>
          {tx(t, "musChd_pnBody",
            "In root position a triad is fingers 1, 3 and 5 in either hand. In the right hand, first inversion is usually 1 2 5 and second inversion 1 3 5. A common first way to accompany a song is to play the root alone in the left hand and the chord in the right, choosing the inversion that keeps the right hand close to where it already is.")}
        </p>
      </ForInstrument>
      <ForInstrument only="guitar">
        <H3>{tx(t, "musChd_gtTitle", "Six strings, three notes")}</H3>
        <p>
          {tx(t, "musChd_gtBody",
            "A guitar chord repeats notes to fill the strings. The open C shape, from the A string up, is C E G C E: a triad with two notes doubled. The open E shape is E B E G♯ B E; slide it up with a finger across all the strings (a barre) and it becomes the major chord of any root, F at fret 1, G at fret 3. Lift the finger that holds the third (G♯) and the same shape is minor.")}
        </p>
      </ForInstrument>

      <H2>{tx(t, "musChd_pract", "Practice")}</H2>
      <p>
        {tx(t, "musChd_practBody",
          "Learn major and minor by ear first: they are most of what you will meet. When reading, find the root before anything else, and only then ask about the quality.")}
      </p>
      <MusicChordQuizFigure t={t} />

      <p>
        {tx(t, "musChd_next",
          "One chord is a colour. Two chords in a row are already a story: something moves, and something arrives. The next chapter asks which chords belong to a key, what each of them does there, and why the same few progressions carry thousands of songs.")}
      </p>

      <KeyIdeas t={t} id="musChd" items={[
        "A triad is two thirds stacked on a root: root, third, fifth. Major is 4 + 3 half steps, minor 3 + 4, diminished 3 + 3, augmented 4 + 4.",
        "Major and minor share the root and the fifth; only the third differs, by a half step.",
        "A pure major chord has frequencies 4 : 5 : 6, three neighbouring harmonics; a minor one 10 : 12 : 15. Equal temperament comes close to both.",
        "An inversion puts another note at the bottom without changing the root; the symbol shows it with a slash, C/E.",
        "A seventh chord adds one more third: maj7, 7, m7, m7♭5 and °7 are the common ones.",
        "G7 holds the tritone B–F, which closes on C–E: that is why it leads home to C.",
      ]} />
    </Article>
  );
}
