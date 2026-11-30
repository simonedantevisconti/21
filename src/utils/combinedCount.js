import { createTrainingSequence } from "./deck.js";

import { calculateRunningCount, getCountHistory } from "./counting.js";

import { calculateTrueCount } from "./trueCount.js";

export const COMBINED_ROUND_COUNT = 5;

export const COMBINED_QUESTION_COUNT = 15;

export const COMBINED_MIN_ACCURACY = 90;

function shuffle(items) {
  const values = [...items];

  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [values[i], values[j]] = [values[j], values[i]];
  }

  return values;
}

export function roundTrueCount(value) {
  return Math.round(value * 100) / 100;
}

export function createCombinedRounds(
  systemId = "hi-lo",
  roundCount = COMBINED_ROUND_COUNT,
) {
  if (!Number.isInteger(roundCount) || roundCount < 1 || roundCount > 10) {
    throw new Error("Numero di sequenze non valido.");
  }

  return Array.from({ length: roundCount }, (_, index) => {
    const initialDecks = Math.random() < 0.5 ? 2 : 3;

    const removedDecks = Math.random() < 0.5 ? 0.5 : 1;

    const initialCards = initialDecks * 52;

    const cardCount = removedDecks * 52;

    const cards = createTrainingSequence(cardCount, initialDecks);

    const remainingCards = initialCards - cardCount;

    const remainingDecks = remainingCards / 52;

    const runningCount = calculateRunningCount(cards, systemId);

    const trueCount = roundTrueCount(
      calculateTrueCount(runningCount, remainingDecks),
    );

    const possibleDecks = Array.from(
      { length: initialDecks * 2 },
      (_, i) => (i + 1) / 2,
    );

    const deckOptions = [
      remainingDecks,
      ...shuffle(
        possibleDecks.filter((value) => value !== remainingDecks),
      ).slice(0, 3),
    ].sort((a, b) => a - b);

    const possibleTrueCounts = [
      trueCount - 2,
      trueCount - 1,
      trueCount + 1,
      trueCount + 2,
      -trueCount,
      runningCount,
      0,
    ].map(roundTrueCount);

    const wrongTrueCounts = [...new Set(possibleTrueCounts)].filter(
      (value) => value !== trueCount,
    );

    const trueCountOptions = [
      trueCount,
      ...shuffle(wrongTrueCounts).slice(0, 3),
    ].sort((a, b) => a - b);

    return {
      id: index + 1,

      systemId,

      initialDecks,

      initialCards,

      cards,

      cardCount,

      remainingCards,

      remainingDecks,

      runningCount,

      trueCount,

      deckOptions,

      trueCountOptions,

      history: getCountHistory(cards, systemId),
    };
  });
}

export function evaluateCombinedAnswer(round, type, userAnswer) {
  const correctAnswers = {
    "running-count": round.runningCount,
    "deck-estimation": round.remainingDecks,
    "true-count": round.trueCount,
  };

  if (!Object.hasOwn(correctAnswers, type) || !Number.isFinite(userAnswer)) {
    throw new Error("Risposta non valida.");
  }

  const correctAnswer = correctAnswers[type];

  return {
    roundId: round.id,

    type,

    userAnswer,

    correctAnswer,

    isCorrect: userAnswer === correctAnswer,
  };
}

export function getCombinedResult(answers) {
  const total = answers.length;

  const correct = answers.filter((answer) => answer.isCorrect === true).length;

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    type: "combined-count",

    total,

    correct,

    incorrect: total - correct,

    accuracy,

    passed:
      total === COMBINED_QUESTION_COUNT &&
      correct / total >= COMBINED_MIN_ACCURACY / 100,

    history: answers,
  };
}
