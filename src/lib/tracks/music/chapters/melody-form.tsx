"use client";

// Melody and form, the last lesson of the track. Notes in and out of the chord
// (passing, neighbour, suspension, anticipation); contour, steps and leaps;
// motif and its transformations; question and answer in Beethoven's tune;
// how phrases build a song (12-bar blues, AABA, verse and chorus), and the
// length of a form from its bars and tempo.

import { H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { LiveFormula } from "@/components/lesson/LiveFormula";
import { Equation } from "@/components/lesson/Tex";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { MusicMelodyEditorFigure } from "@/components/lesson/figures/music/MelodyEditorFigure";
import { MusicMotifFigure } from "@/components/lesson/figures/music/MotifFigure";
import { MusicOdeFigure } from "@/components/lesson/figures/music/OdeFigure";
import { MusicFormFigure } from "@/components/lesson/figures/music/FormFigure";
import { MusicMelodyQuizFigure } from "@/components/lesson/figures/music/MelodyQuizFigure";
import { formLengthNumbers } from "../live/harmony";

const r = String.raw;

export function MelodyFormContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "musMel_intro",
          "What stays in your head after a song is over is almost always the melody. It is only one note at a time, and it uses everything in this track: pitch, rhythm, scale and chords. In this last chapter you will see how a melody leans on its chords, how a few notes grow into a phrase, how phrases talk to each other, and how they build a whole song. By the end you will have written a tune of your own.")}
      </Lead>

      <Goals t={t} id="musMel" items={[
        "Tell the chord tones of a melody from the notes that pass between them, and name the common types.",
        "Describe a melody by its contour, its steps and its leaps.",
        "Develop a short motif by repeating, moving, inverting or stretching it.",
        "Hear the difference between a phrase that asks and a phrase that answers.",
        "Recognise the 12-bar blues, AABA, and verse and chorus, and work out how long a form lasts.",
        "Write a short melody over a given chord progression.",
      ]} />

      <H2>{tx(t, "musMel_chord", "Notes that rest, notes that move")}</H2>
      <p>
        {tx(t, "musMel_chordBody",
          "While a chord sounds, each note of the melody either belongs to it or does not. Chord tones sound at rest. The others create a small tension, and the ear expects it to be released, usually by a step to a chord tone. If a melody used only chord tones, it would sound like a broken chord. If it never landed on one, it would sound lost. Most tunes live in between, with chord tones on the strong beats (chapter 7) and movement between them.")}
      </p>
      <LessonTable
        headers={[tx(t, "musMel_tType", "Note outside the chord"), tx(t, "musMel_tHow", "How it comes and goes"), tx(t, "musMel_tEx", "Example over C (C E G)")]}
        rows={[
          [tx(t, "musMel_n1", "passing note"), tx(t, "musMel_h1", "by step, on in the same direction"), tx(t, "musMel_x1", "E F G: the F")],
          [tx(t, "musMel_n2", "neighbour note"), tx(t, "musMel_h2", "a step away and back"), tx(t, "musMel_x2", "E F E: the F")],
          [tx(t, "musMel_n3", "suspension"), tx(t, "musMel_h3", "held over from the last chord, then a step down"), tx(t, "musMel_x3", "F kept from an F chord, then E")],
          [tx(t, "musMel_n4", "anticipation"), tx(t, "musMel_h4", "arrives by step before its chord does"), tx(t, "musMel_x4", "D played while C still sounds, then D over G")],
          [tx(t, "musMel_n5", "reached or left by leap"), tx(t, "musMel_h5", "a leap on one side, for emphasis"), tx(t, "musMel_x5", "C A G: the A")],
        ]}
      />

      <MusicMelodyEditorFigure t={t} />

      <H2>{tx(t, "musMel_shape", "The shape of a line")}</H2>
      <p>
        {tx(t, "musMel_shapeBody",
          "Forget the note names and draw only the ups and downs: that is the contour, and people recognise tunes by it even when the exact intervals are wrong. Most movement is by step, because steps are easy to sing. Leaps are rarer, so they stand out. \"Over the Rainbow\" opens with a leap of a whole octave, and what follows is typical: after a big leap, melodies tend to turn back and fill in the gap. Another habit is to save the highest note for one important place. In \"Happy Birthday\" it comes in the third phrase, just before the person's name.")}
      </p>

      <H2>{tx(t, "musMel_motif", "A few notes that grow")}</H2>
      <p>
        {tx(t, "musMel_motifBody",
          "A listener cannot remember thirty unrelated notes, but can easily remember four, and then notice what happens to them. Such a small idea is a motif. The best known is the opening of Beethoven's Fifth Symphony: three short notes and a long one, from which most of the first movement is built. Composers have a small set of moves for it: repeat it, start it on another degree (a sequence), turn it upside down, play it backwards, make it slower or faster. Repetition gives the ear something to hold; change gives it a reason to keep listening.")}
      </p>
      <Equation label={tx(t, "musMel_eqMoves", "The moves, on a motif of scale steps")}
        where={[
          [r`x_i`, tx(t, "musMel_wx", "the i-th note of the motif, counted in scale steps from the tonic (0 is degree 1, 1 is degree 2…)")],
          [r`k`, tx(t, "musMel_wk", "how many scale steps the sequence moves: positive up, negative down")],
          [r`2x_1 - x_i`, tx(t, "musMel_wi", "the mirror image about the first note: what was s steps above it is now s steps below, since x₁ − (x_i − x₁) = 2x₁ − x_i")],
          [r`n`, tx(t, "musMel_wn", "the number of notes in the motif")],
        ]}
        words={tx(t, "musMel_eqMovesWords", "A sequence adds the same number to every note, an inversion mirrors every note about the first, and going backwards reads the list from the end.")}>
        {r`\begin{aligned} \text{${tx(t, "musMel_eqSeq", "sequence")}} &:\ x_i \to x_i + k \\ \text{${tx(t, "musMel_eqInv", "upside down")}} &:\ x_i \to 2x_1 - x_i \\ \text{${tx(t, "musMel_eqRet", "backwards")}} &:\ x_i \to x_{n + 1 - i} \end{aligned}`}
      </Equation>

      <MusicMotifFigure t={t} />

      <H2>{tx(t, "musMel_phrase", "Question and answer")}</H2>
      <p>
        {tx(t, "musMel_phraseBody",
          "Motifs join into phrases, which are often four bars long, about as much as a singer sings in one breath. A phrase ends with a cadence (chapter 19), and phrases like to come in pairs. The first ends away from home, usually over V: a question. The second begins the same way and ends on the tonic, over I: the answer. The pair is called a period, and its two halves the antecedent and the consequent. The theme Beethoven wrote for the \"Ode to Joy\" in his Ninth Symphony (1824) is as clear an example as you could wish for.")}
      </p>

      <MusicOdeFigure t={t} />

      <p>
        {tx(t, "musMel_ode",
          "Phrases 1 and 2 share their first three bars and differ only in the last. Phrase 3 brings something new and more restless: it starts over V and ends on V, on the lowest note of the tune. By then the listener is waiting for the opening to come back, and phrase 4 grants the wish. Naming each phrase with a letter, with a prime for a small change, gives A A′ B A′. (The harmony here is a simple one, to make the roles easy to see; Beethoven's own is richer, and in the real tune the last phrase enters one beat early.)")}
      </p>

      <H2>{tx(t, "musMel_form", "From phrases to songs")}</H2>
      <p>
        {tx(t, "musMel_formBody",
          "The same idea works on a larger scale: state something, repeat it, go somewhere else, return. The order of the sections is the form of a piece. Three forms account for a great deal of popular music.")}
      </p>
      <LessonTable
        headers={[tx(t, "musMel_tForm", "Form"), tx(t, "musMel_tPlan", "Plan"), tx(t, "musMel_tIdea", "The idea"), tx(t, "musMel_tSongs", "Examples")]}
        rows={[
          [tx(t, "musMel_f1", "12-bar blues"), tx(t, "musMel_pl1", "3 lines of 4 bars"), tx(t, "musMel_i1", "a line, the same line over another chord, a reply"), tx(t, "musMel_e1", "\"Johnny B. Goode\"")],
          ["AABA", tx(t, "musMel_pl2", "4 sections of 8 bars = 32"), tx(t, "musMel_i2", "state, repeat, contrast (the bridge), return"), tx(t, "musMel_e2", "\"Over the Rainbow\"; \"The Girl from Ipanema\", with a longer B")],
          [tx(t, "musMel_f3", "verse and chorus"), tx(t, "musMel_pl3", "V C V C bridge C"), tx(t, "musMel_i3", "the verse tells the story, the chorus repeats the message"), tx(t, "musMel_e3", "most pop and rock since the 1960s")],
        ]}
      />
      <p>
        {tx(t, "musMel_blues",
          "The blues has its own harmony too. Its three chords, I, IV and V, are all played as dominant sevenths, so even home carries a tritone and never sounds quite at rest. The strict rule of the last chapter, that a dominant seventh must resolve, simply does not apply here, and the clash between the minor thirds of the blues scale and the major thirds of the chords is part of the style.")}
      </p>

      <MusicFormFigure t={t} />

      <H3>{tx(t, "musMel_len", "How long does it last?")}</H3>
      <LiveFormula label={tx(t, "musMel_live", "The length of a form")}
        tex={r`T = \frac{B \times b \times 60}{q}`}
        vars={[
          { id: "B", label: tx(t, "musMel_liveB", "bars (B)"), min: 4, max: 96, step: 4, value: 32, fmt: v => String(v) },
          { id: "b", label: tx(t, "musMel_liveb", "beats per bar (b)"), min: 2, max: 4, step: 1, value: 4, fmt: v => String(v) },
          { id: "q", label: tx(t, "musMel_liveq", "tempo (q)"), min: 50, max: 180, step: 2, value: 120, fmt: v => `${v} BPM` },
        ]}
        compute={formLengthNumbers}
        where={[
          [r`T`, tx(t, "musMel_wT", "how long the music lasts, in seconds")],
          [r`B`, tx(t, "musMel_wBars", "the number of bars")],
          [r`b`, tx(t, "musMel_wBeats", "the beats in each bar: 4 in 4/4, 3 in 3/4")],
          [r`q`, tx(t, "musMel_wq", "the tempo in beats per minute; each beat lasts 60/q seconds (chapter 5)")],
        ]}
        note={tx(t, "musMel_liveNote", "A 32-bar song at 120 BPM lasts 64 seconds. That is why jazz musicians play the form many times, improvising over the same chords, and why a pop song of three minutes has room for three choruses.")} />

      <H2>{tx(t, "musMel_write", "Write your first tune")}</H2>
      <p>
        {tx(t, "musMel_writeBody",
          "Go back to the melody editor and follow these steps. 1. Start empty, with the chords I–V–vi–IV. 2. On beat 1 of each bar put a chord tone, choosing notes that are near each other. 3. Put another chord tone on beat 3. 4. Fill the other beats with steps, and leave at least two empty, so that the tune can breathe. 5. Make bar 2 echo the shape of bar 1. 6. Listen, change one note, listen again. The last step is most of the work, for beginners and for professionals.")}
      </p>
      <MusicMelodyQuizFigure t={t} />

      <H2>{tx(t, "musMel_end", "The whole track in one song")}</H2>
      <p>
        {tx(t, "musMel_endBody",
          "Put on a song you love and listen to it once for each part of this track. Sound: which instruments are playing, and how do their timbres differ? Rhythm: where is beat 1, and what falls off the beat? Notes and scales: sing the home note; is the third above it major or minor? Harmony: does the bass come back home at the end of the loop? Melody and form: where does the chorus start, and what makes it feel bigger? You began with air moving back and forth. You can now follow the path from there to a song, and take any part of it further: an instrument, a choir, a composition, or simply better listening.")}
      </p>

      <KeyIdeas t={t} id="musMel" items={[
        "Chord tones sound at rest; other notes create a small tension that is usually released by step: passing and neighbour notes, suspensions, anticipations.",
        "Melodies move mostly by step; a leap stands out and is often followed by a turn back. The contour is what people remember.",
        "A motif grows by repetition, sequence (x + k), inversion (2x₁ − x), going backwards and changes of speed; its rhythm is what the ear holds on to best.",
        "Phrases pair up as question (ending away from the tonic, often on V) and answer (ending on the tonic, over I).",
        "Form is repetition, contrast and return: the 12-bar blues, AABA, verse and chorus.",
        "A form of B bars with b beats at q BPM lasts B × b × 60 / q seconds.",
      ]} />
    </Article>
  );
}
