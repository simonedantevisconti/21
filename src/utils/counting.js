import { getCountingSystem } from "../data/countingSystems.js";

export function getCardValue(card, systemId = "hi-lo") {
  const system = getCountingSystem(systemId);

  if (!system) {
    throw new Error("Sistema di conteggio non valido.");
  }

  const value = system.values[card?.rank];

  if (typeof value !== "number") {
    throw new Error("Valore della carta non valido.");
  }

  return value;
}

export function calculateRunningCount(cards, systemId = "hi-lo") {
  return cards.reduce((total, card) => total + getCardValue(card, systemId), 0);
}

export function getCountHistory(cards, systemId = "hi-lo") {
  let runningCount = 0;

  return cards.map((card, index) => {
    const value = getCardValue(card, systemId);

    runningCount += value;

    return {
      card,
      position: index + 1,
      value,
      runningCount,
    };
  });
}

export function evaluateAnswer(answer, cards, systemId = "hi-lo") {
  if (
    (typeof answer !== "number" && typeof answer !== "string") ||
    String(answer).trim() === ""
  ) {
    throw new Error("Risposta non valida.");
  }

  const userAnswer = Number(answer);

  if (!Number.isSafeInteger(userAnswer)) {
    throw new Error("Inserisci un numero intero.");
  }

  const correctAnswer = calculateRunningCount(cards, systemId);

  return {
    userAnswer,
    correctAnswer,
    isCorrect: userAnswer === correctAnswer,
    difference: Math.abs(userAnswer - correctAnswer),
    cardCount: cards.length,
    systemId,
  };
}

export function formatCount(value) {
  return value > 0 ? `+${value}` : String(value);
}
