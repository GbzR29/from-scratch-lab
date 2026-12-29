"use client";

// Harmony: the chords of a key and how they follow each other. The circle of
// fifths (12 × 7 = 84 = 7 × 12); a triad on each degree, its quality read off
// the scale; Roman numerals; home, away and tension; the minor key and its V;
// cadences; common progressions; moving the voices as little as possible.

import { H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { Derivation } from "@/components/lesson/Derivation";
import { LiveFormula } from "@/components/lesson/LiveFormula";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { ForInstrument } from "@/components/lesson/kit/audio/useInstrument";
import { fifth, nameOf } from "@/components/lesson/figures/music/harmony";
import { MusicCircleFigure } from "@/components/lesson/figures/music/CircleFigure";
import { MusicProgressionFigure } from "@/components/lesson/figures/music/ProgressionFigure";
import { MusicProgressionQuizFigure } from "@/components/lesson/figures/music/ProgressionQuizFigure";
import { degreeChordNumbers } from "../live/harmony";

const r = String.raw;

export function ProgressionsContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "musPrg_intro",
          "\"Let It Be\", \"No Woman, No Cry\" and countless other songs open with the same chords in the same order: C, G, Am, F. Nobody was copying: these chords belong together, and each has a job. This chapter finds the chords of any key, says what each one does, and shows how a chain of them leaves home, builds tension and comes back.")}
      </Lead>

      <Goals t={t} id="musPrg" items={[
        "Read the circle of fifths: signatures, relative minors, and which keys are close to each other.",
        "Build the seven chords of a major key and write them with Roman numerals.",
        "Explain why I, IV and V are major, ii, iii and vi minor, and vii° diminished.",
        "Say which chords feel like home, which move away and which create tension.",
        "Recognise the four cadences by ear, and explain why a minor key borrows a major V.",
        "Play common progressions in any key, moving each voice as little as possible.",
      ]} />

      <H2>{tx(t, "musPrg_circle", "The line of fifths becomes a circle")}</H2>
      <p>
        {tx(t, "musPrg_circleBody",
          "Chapter 15 promised that the line of fifths bends into a circle. On the piano it must. A fifth is 7 half steps, and after twelve of them you have climbed exactly seven octaves and are back on the same key.")}
      </p>
      <Equation label={tx(t, "musPrg_eqCircle", "Why the circle closes")}
        where={[
          [r`7`, tx(t, "musPrg_w7", "half steps in a perfect fifth")],
          [r`12`, tx(t, "musPrg_w12", "half steps in an octave, and also the number of fifths needed")],
        ]}
        words={tx(t, "musPrg_eqCircleWords", "7 and 12 have no common divisor, so the twelve fifths visit all twelve keys before returning to the first.")}>
        {r`12\ \text{${tx(t, "musPrg_eqFifths", "fifths")}} \times 7 = 84 = 7\ \text{${tx(t, "musPrg_eqOctaves", "octaves")}} \times 12`}
      </Equation>
      <p>
        {tx(t, "musPrg_circleRead",
          "Each step clockwise adds a sharp or removes a flat. At the bottom, F♯ (6 sharps) and G♭ (6 flats) are the same key of the piano with two names. Neighbours on the circle differ by one note, so they have six in common, and a song can slip from one to the other almost unnoticed. The circle also shows, at a glance, the chords of each key.")}
      </p>

      <MusicCircleFigure t={t} />

      <H2>{tx(t, "musPrg_seven", "A chord on every degree")}</H2>
      <p>
        {tx(t, "musPrg_sevenBody",
          "Take a major scale and build a triad on each note, using only notes of the scale. You do not choose the quality of each chord: the scale decides it, because its half steps fall in different places above each degree.")}
      </p>
      <Derivation t={t} label={tx(t, "musPrg_dDeg", "Why ii is minor and vii° diminished")}
        steps={[
          { tex: r`M = 0,\ 2,\ 4,\ 5,\ 7,\ 9,\ 11,\ 12,\ 14,\ 16,\ 17,\ldots`, why: tx(t, "musPrg_d0", "the half steps from the tonic to degrees 1, 2, 3… of the major scale, continued into the next octave (add 12)") },
          { tex: r`\text{${tx(t, "musPrg_dChord", "chord on degree")}}\ k:\ k,\ k + 2,\ k + 4`, why: tx(t, "musPrg_d1", "stacking thirds means taking every other degree") },
          { tex: r`k = 1:\ 4 - 0 = 4,\ \ 7 - 4 = 3`, why: tx(t, "musPrg_d2", "on degree 1: 4 + 3, a major chord. Degrees 4 (9 − 5, 12 − 9) and 5 (11 − 7, 14 − 11) also give 4 + 3") },
          { tex: r`k = 2:\ 5 - 2 = 3,\ \ 9 - 5 = 4`, why: tx(t, "musPrg_d3", "on degree 2: 3 + 4, minor. So are degrees 3 and 6") },
          { tex: r`k = 7:\ 14 - 11 = 3,\ \ 17 - 14 = 3`, why: tx(t, "musPrg_d4", "on degree 7: 3 + 3, diminished. It holds degrees 7 and 4, the scale's only tritone") },
        ]} />
      <p>
        {tx(t, "musPrg_roman",
          "Chords are numbered with Roman numerals, upper case for major, lower case for minor, with ° for diminished: I ii iii IV V vi vii°. (In many books, and often in Brazil, all are upper case and the quality is written beside them: IIm, VIm.) The advantage over letters is that numerals describe every key at once. I–V–vi–IV is C–G–Am–F in C and D–A–Bm–G in D, the same progression, transposed.")}
      </p>
      <LiveFormula label={tx(t, "musPrg_live", "Try it: the chord on any degree of any major key")}
        tex={r`M(k + 2) - M(k), \qquad M(k + 4) - M(k + 2)`}
        vars={[
          { id: "p", label: tx(t, "musPrg_liveP", "key"), min: -5, max: 6, step: 1, value: 2, fmt: v => nameOf(fifth(v)) },
          { id: "k", label: tx(t, "musPrg_liveK", "degree (k)"), min: 1, max: 7, step: 1, value: 6, fmt: v => String(v) },
        ]}
        compute={degreeChordNumbers(t)}
        where={[
          [r`M(k)`, tx(t, "musPrg_wM", "half steps from the tonic to degree k: 0 2 4 5 7 9 11, then 12 14 16 17 for degrees 8 to 11")],
          [r`k`, tx(t, "musPrg_wk", "the degree the chord is built on; the two differences are its lower and upper third (4 major, 3 minor)")],
        ]}
        note={tx(t, "musPrg_liveNote", "Move the degree and watch the pair 4 + 3, 3 + 4 or 3 + 3. Then move the key: the numbers do not change, only the name of the chord.")} />

      <H2>{tx(t, "musPrg_jobs", "Home, away and tension")}</H2>
      <p>
        {tx(t, "musPrg_jobsBody",
          "Why do some chords feel like arrivals and others like departures? Compare their notes with the I chord. The vi and iii each share two notes with I, so they feel close to home. The IV and ii have degree 4 and no leading tone: they move away without urgency. The V and vii° contain the leading tone, a half step below the tonic, and pull towards it; with the seventh added, V7 also has degree 4, and with it the tritone of the last chapter.")}
      </p>
      <LessonTable
        headers={[tx(t, "musPrg_tJob", "Job"), tx(t, "musPrg_tName", "Usual name"), tx(t, "musPrg_tChords", "Chords"), tx(t, "musPrg_tInC", "In C"), tx(t, "musPrg_tFeels", "What it feels like")]}
        rows={[
          [tx(t, "musPrg_jHome", "home"), tx(t, "musPrg_nT", "tonic"), "I, vi, iii", "C, Am, Em", tx(t, "musPrg_fT", "rest: the music could stop here (most of all on I)")],
          [tx(t, "musPrg_jAway", "away"), tx(t, "musPrg_nS", "subdominant"), "IV, ii", "F, Dm", tx(t, "musPrg_fS", "setting out, opening up")],
          [tx(t, "musPrg_jTension", "tension"), tx(t, "musPrg_nD", "dominant"), "V, V7, vii°", "G, G7, B°", tx(t, "musPrg_fD", "waiting to resolve")],
        ]}
      />
      <p>
        {tx(t, "musPrg_path",
          "Much Western music follows the path home → away → tension → home: I–IV–V–I, or, in jazz, ii–V–I. In the second one the roots go D, G, C, each a fifth below the last: two steps back round the circle, landing on home. These are habits, not laws. Rock often goes V–IV–I, in the other direction, and nobody complains.")}
      </p>

      <MusicProgressionFigure t={t} />

      <H3>{tx(t, "musPrg_voices", "Moving as little as possible")}</H3>
      <p>
        {tx(t, "musPrg_voicesBody",
          "Think of a chord progression as a small choir: each note is a singer going from chord to chord. If every chord is played in root position, all the singers jump together. If each chord takes the inversion nearest to the one before, shared notes stay and the others move by a step or so. In C–G–Am–F, three upper voices in root position travel 31 half steps in total; in the nearest inversions, only 9. The chords are the same, but the second version sounds connected, and it is easier to play. This is called voice leading.")}
      </p>
      <Derivation t={t} label={tx(t, "musPrg_dVoice", "Counting the movement in C–G–Am–F")}
        steps={[
          { tex: r`\text{C E G} \to \text{B D G}:\ 1 + 2 + 0 = 3`, why: tx(t, "musPrg_v0", "C falls a half step to B, E falls a whole step to D, and G, which both chords have, stays") },
          { tex: r`\text{B D G} \to \text{C E A}:\ 1 + 2 + 2 = 5`, why: tx(t, "musPrg_v1", "G and Am share no note, so all three move, but only by a step") },
          { tex: r`\text{C E A} \to \text{C F A}:\ 0 + 1 + 0 = 1`, why: tx(t, "musPrg_v2", "Am and F share A and C: only E moves, up a half step") },
          { tex: r`3 + 5 + 1 = \amber{9}`, why: tx(t, "musPrg_v3", "the total, against 15 + 5 + 11 = 31 for root positions, choosing the nearest octave each time") },
        ]} />

      <H2>{tx(t, "musPrg_minor", "Minor keys and their borrowed V")}</H2>
      <p>
        {tx(t, "musPrg_minorBody",
          "The natural minor gives i ii° III iv v VI VII. Its v is a minor chord, Em in A minor, with G instead of G♯: no leading tone, so little pull. That is the problem chapter 16 solved with the harmonic minor, and here is the reason for its name. Raise G to G♯ and v becomes a major V, E, or E7 with its tritone G♯–D. So minor keys usually have a major V for arriving home, while the other chords stay natural. A famous descent uses both: Am–G–F–E, i–VII–VI–V, the Andalusian cadence, heard in flamenco and in \"Hit the Road Jack\".")}
      </p>

      <H2>{tx(t, "musPrg_cad", "Cadences: how phrases end")}</H2>
      <p>
        {tx(t, "musPrg_cadBody",
          "The last two chords of a phrase work like punctuation. They are called a cadence, and four kinds cover nearly all cases.")}
      </p>
      <LessonTable
        headers={[tx(t, "musPrg_tCad", "Cadence"), tx(t, "musPrg_tChords", "Chords"), tx(t, "musPrg_tInC", "In C"), tx(t, "musPrg_tLike", "Like"), tx(t, "musPrg_tEffect", "Effect")]}
        rows={[
          [tx(t, "musPrg_c1", "perfect (authentic)"), "V → I", "G → C", tx(t, "musPrg_p1", "a full stop"), tx(t, "musPrg_e1", "the leading tone rises to the tonic: arrival")],
          [tx(t, "musPrg_c2", "half"), "… → V", "… → G", tx(t, "musPrg_p2", "a comma or a question mark"), tx(t, "musPrg_e2", "stops on the tension; more must come")],
          [tx(t, "musPrg_c3", "plagal"), "IV → I", "F → C", tx(t, "musPrg_p3", "a softer full stop"), tx(t, "musPrg_e3", "the \"Amen\" at the end of a hymn")],
          [tx(t, "musPrg_c4", "deceptive"), "V → vi", "G → Am", tx(t, "musPrg_p4", "\"but then…\""), tx(t, "musPrg_e4", "promises I and delivers its close relative")],
        ]}
      />

      <H2>{tx(t, "musPrg_common", "A handful of progressions")}</H2>
      <LessonTable
        headers={[tx(t, "musPrg_tNum", "Numerals"), tx(t, "musPrg_tKey", "In C (or A minor)"), tx(t, "musPrg_tSongs", "Where you hear it")]}
        rows={[
          ["I–V–vi–IV", "C G Am F", tx(t, "musPrg_s1", "\"Let It Be\", \"No Woman, No Cry\"")],
          ["I–vi–IV–V", "C Am F G", tx(t, "musPrg_s2", "\"Stand by Me\", the ballads of the 1950s")],
          ["I–IV–V", "C F G", tx(t, "musPrg_s3", "\"Twist and Shout\", blues, folk")],
          ["ii7–V7–Imaj7", "Dm7 G7 Cmaj7", tx(t, "musPrg_s4", "jazz and bossa nova, almost everywhere")],
          ["i–VI–III–VII", "Am F C G", tx(t, "musPrg_s5", "\"Zombie\" (The Cranberries)")],
          ["i–VII–VI–V", "Am G F E", tx(t, "musPrg_s6", "\"Hit the Road Jack\"")],
        ]}
      />
      <p>
        {tx(t, "musPrg_commonBody",
          "Compare the first and the fifth rows: they are the same four chords, starting from a different one. Whether the ear hears C major or A minor depends on where the loop begins, where the melody rests and which chord lasts longest, just as with the modes.")}
      </p>

      <ForInstrument only="piano">
        <H3>{tx(t, "musPrg_pnTitle", "Your first accompaniment")}</H3>
        <p>
          {tx(t, "musPrg_pnBody",
            "Left hand: the root of each chord, one note per bar. Right hand: C E G, then B D G, C E A, C F A. The right hand hardly moves. Play whole notes until the changes are smooth, then repeat the chord on each beat, and only then add rhythm.")}
        </p>
      </ForInstrument>
      <ForInstrument only="guitar">
        <H3>{tx(t, "musPrg_gtTitle", "Change key with a capo")}</H3>
        <p>
          {tx(t, "musPrg_gtBody",
            "The key of G has comfortable open shapes: G, C, D, Em, Am. A capo at fret c raises them all by c half steps, so the shapes G–D–Em–C with the capo at fret 2 sound as A–E–F♯m–D, the same I–V–vi–IV in A. When you change between C and Am, two fingers can stay where they are, because the chords share two notes. Look for the shared fingers in every change.")}
        </p>
      </ForInstrument>

      <H2>{tx(t, "musPrg_pract", "Practice")}</H2>
      <p>
        {tx(t, "musPrg_practBody",
          "Sing the tonic softly while a phrase plays: at the end you will feel whether the last chord agrees with it. Then learn to name chords by degree, first in C, G and F, until \"vi in G\" is as quick as \"Em\".")}
      </p>
      <MusicProgressionQuizFigure t={t} />

      <p>
        {tx(t, "musPrg_next",
          "Chords are the ground a tune walks on. The last chapter puts the tune on top: which notes of a melody belong to the chord and which only pass, how a phrase asks and answers, and how phrases add up to a whole song.")}
      </p>

      <KeyIdeas t={t} id="musPrg" items={[
        "Twelve fifths make seven octaves (12 × 7 = 84 = 7 × 12), so the line of fifths closes into a circle; neighbouring keys share six of their seven notes.",
        "Triads on the degrees of a major scale are I ii iii IV V vi vii°: the scale fixes each quality. Numerals describe a progression in every key at once.",
        "On the circle, a key's I, IV and V are three neighbours, and vi, ii and iii are their relative minors.",
        "I, vi and iii feel like home, IV and ii move away, V and vii° create tension because they hold the leading tone.",
        "Minor keys raise the 7th to get a major V. Cadences end phrases: perfect V–I, half on V, plagal IV–I, deceptive V–vi.",
        "Good voice leading keeps shared notes and moves the others by the smallest step: C–G–Am–F takes 9 half steps instead of 31.",
      ]} />
    </Article>
  );
}
