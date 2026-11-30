export const COUNTING_THEORY = {
  "hi-lo": {
    subtitle: "Il punto di partenza",
    difficulty: "Base",
    level: 1,

    introduction:
      "Hi-Lo è uno dei sistemi di conteggio delle carte più conosciuti. Associa a ogni carta un valore di +1, 0 oppure -1 ed è particolarmente semplice da memorizzare.",

    rules: [
      "Inizia sempre il conteggio da zero.",
      "Aggiungi 1 quando visualizzi una carta dal 2 al 6.",
      "Mantieni invariato il conteggio con 7, 8 e 9.",
      "Sottrai 1 con 10, figure e assi.",
      "Mantieni il totale accumulato durante tutta la sequenza.",
    ],

    tips: [
      "Memorizza prima i tre gruppi di carte.",
      "Inizia con sequenze brevi e modalità manuale.",
      "Non confondere il valore della carta nel blackjack con il suo valore di conteggio.",
    ],
  },

  "hi-opt-1": {
    subtitle: "Un sistema con assi neutri",
    difficulty: "Intermedio",
    level: 1,

    introduction:
      "Hi-Opt I, abbreviazione di Highly Optimum I, è un sistema di conteggio a livello singolo. A differenza di Hi-Lo, considera neutri sia il 2 sia l'asso.",

    rules: [
      "Inizia sempre il conteggio da zero.",
      "Aggiungi 1 con le carte dal 3 al 6.",
      "Mantieni invariato il conteggio con 2, 7, 8, 9 e assi.",
      "Sottrai 1 con 10, fante, regina e re.",
      "Mantieni il totale accumulato durante la sequenza.",
    ],

    tips: [
      "Presta particolare attenzione al 2 e all'asso.",
      "Non applicare automaticamente le regole di Hi-Lo.",
      "Concentrati sul riconoscimento delle carte neutre.",
    ],
  },

  "hi-opt-2": {
    subtitle: "Il conteggio multilivello",
    difficulty: "Avanzato",
    level: 2,

    introduction:
      "Hi-Opt II è un sistema multilivello che utilizza valori compresi tra -2 e +2. Richiede una maggiore capacità di calcolo mentale rispetto ai sistemi a livello singolo.",

    rules: [
      "Inizia sempre il conteggio da zero.",
      "Aggiungi 1 con 2, 3, 6 e 7.",
      "Aggiungi 2 con 4 e 5.",
      "Mantieni invariato il conteggio con 8, 9 e assi.",
      "Sottrai 2 con 10, fante, regina e re.",
    ],

    tips: [
      "Memorizza separatamente le carte che valgono +1 e +2.",
      "Allenati inizialmente con la modalità manuale.",
      "Aumenta la velocità soltanto quando il calcolo mentale diventa naturale.",
    ],
  },

  "zen-count": {
    subtitle: "Il sistema multilivello con assi",
    difficulty: "Avanzato",
    level: 2,

    introduction:
      "Zen Count è un sistema di conteggio multilivello che utilizza valori da -2 a +2. A differenza di Hi-Opt II, assegna un valore negativo anche all'asso.",

    rules: [
      "Inizia sempre il conteggio da zero.",
      "Aggiungi 1 con 2, 3 e 7.",
      "Aggiungi 2 con 4, 5 e 6.",
      "Mantieni invariato il conteggio con 8 e 9.",
      "Sottrai 1 quando visualizzi un asso.",
      "Sottrai 2 con 10, fante, regina e re.",
    ],

    tips: [
      "Presta attenzione alla differenza tra assi e figure.",
      "Memorizza il valore del 6, diverso da Hi-Opt II.",
      "Privilegia inizialmente la precisione rispetto alla velocità.",
    ],
  },
};

export function getCountingTheory(systemId) {
  return COUNTING_THEORY[systemId];
}
