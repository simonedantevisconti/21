export const COUNTING_SYSTEMS = {
  "hi-lo": {
    id: "hi-lo",
    name: "Hi-Lo",
    difficulty: "beginner",
    description: "Il sistema di conteggio più semplice e diffuso.",
    values: {
      2: 1,
      3: 1,
      4: 1,
      5: 1,
      6: 1,
      7: 0,
      8: 0,
      9: 0,
      10: -1,
      jack: -1,
      queen: -1,
      king: -1,
      ace: -1,
    },
  },

  "hi-opt-1": {
    id: "hi-opt-1",
    name: "Hi-Opt I",
    difficulty: "intermediate",
    description: "Sistema a livello singolo con assi neutri.",
    values: {
      2: 0,
      3: 1,
      4: 1,
      5: 1,
      6: 1,
      7: 0,
      8: 0,
      9: 0,
      10: -1,
      jack: -1,
      queen: -1,
      king: -1,
      ace: 0,
    },
  },

  "hi-opt-2": {
    id: "hi-opt-2",
    name: "Hi-Opt II",
    difficulty: "advanced",
    description: "Sistema multilivello con valori da -2 a +2.",
    values: {
      2: 1,
      3: 1,
      4: 2,
      5: 2,
      6: 1,
      7: 1,
      8: 0,
      9: 0,
      10: -2,
      jack: -2,
      queen: -2,
      king: -2,
      ace: 0,
    },
  },

  "zen-count": {
    id: "zen-count",
    name: "Zen Count",
    difficulty: "advanced",
    description: "Sistema multilivello che include gli assi.",
    values: {
      2: 1,
      3: 1,
      4: 2,
      5: 2,
      6: 2,
      7: 1,
      8: 0,
      9: 0,
      10: -2,
      jack: -2,
      queen: -2,
      king: -2,
      ace: -1,
    },
  },
};

export const COUNTING_SYSTEM_LIST = Object.values(COUNTING_SYSTEMS);

export function getCountingSystem(systemId) {
  return COUNTING_SYSTEMS[systemId];
}
