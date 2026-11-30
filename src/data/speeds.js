export const TRAINING_SPEEDS = {
  manual: {
    id: "manual",
    name: "Manuale",
    delay: null,
    description: "Avanza manualmente.",
  },

  easy: {
    id: "easy",
    name: "Easy",
    delay: 3000,
    description: "3 secondi per carta",
  },

  medium: {
    id: "medium",
    name: "Medium",
    delay: 1500,
    description: "1,5 secondi per carta",
  },

  hard: {
    id: "hard",
    name: "Hard",
    delay: 750,
    description: "0,75 secondi per carta",
  },
};

export const TRAINING_SPEED_LIST = Object.values(TRAINING_SPEEDS);

export function getTrainingSpeed(speedId) {
  return TRAINING_SPEEDS[speedId];
}
