// PT chapter titles and section names for the music track (see music/index.tsx).

const track = {
  titles: {
    "what-is-sound": "O que é som?",
    pitch: "Altura e frequência",
    timbre: "Timbre e harmônicos",
    loudness: "Intensidade e envelope",
    pulse: "Pulso e andamento",
    durations: "Duração das notas",
    meter: "Compasso e fórmula de compasso",
    syncopation: "Síncope",
    "playing-in-time": "Tocar no tempo: dedilhado e metrônomo",
    "note-names": "Nomes das notas e o teclado",
    staff: "A pauta e as claves",
    accidentals: "Sustenidos, bemóis e bequadros",
    temperament: "Temperamento igual",
    intervals: "Intervalos",
    "major-scale": "A escala maior",
    "minor-scale": "Escalas menores",
    modes: "Os modos e a escala pentatônica",
    chords: "Acordes: tríades e sétimas",
    progressions: "Círculo das quintas e progressões de acordes",
    "melody-form": "Melodia e forma",
  } as Record<string, string>,
  sections: {
    Sound: "Som",
    Rhythm: "Ritmo",
    Notes: "Notas",
    Scales: "Escalas",
    Harmony: "Harmonia",
    "Melody & Form": "Melodia e forma",
  } as Record<string, string>,
};

export default track;
