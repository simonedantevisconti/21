import { calculateRunningCount } from "../counting.js";

import { SIMULATION_ROUNDS } from "./gameEngine.js";

export function evaluateSimulationCount(game, userAnswer) {
  if (game.status !== "finished" || !Number.isSafeInteger(userAnswer)) {
    throw new Error("Verifica non valida.");
  }

  const correctAnswer = calculateRunningCount(
    game.observedCards,
    game.systemId,
  );

  return {
    roundNumber: game.roundNumber,

    userAnswer,

    correctAnswer,

    isCorrect: userAnswer === correctAnswer,

    difference: Math.abs(userAnswer - correctAnswer),

    observedCards: game.observedCards.length,

    remainingCards: game.shoe.length,

    roundProfit: game.roundProfit,
  };
}

export function getSimulationResult(answers, game) {
  const total = answers.length;

  const correct = answers.filter((entry) => entry.isCorrect).length;

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    type: "table-simulation",

    systemId: game.systemId,

    levelId: 16,

    total,
    correct,

    incorrect: total - correct,

    accuracy,

    passed: total === SIMULATION_ROUNDS && accuracy >= 90,

    finalCredits: game.credits,

    history: answers,

    completedAt: new Date().toISOString(),
  };
}
