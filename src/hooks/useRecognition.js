import { useState } from "react";

import { createTrainingSequence } from "../utils/deck";

import { getCardValue } from "../utils/counting";

import { getCountingSystem } from "../data/countingSystems";

function createInitialSession() {
  return {
    status: "idle",
    systemId: null,
    sequence: [],
    currentIndex: 0,
    selectedAnswer: null,
    answers: [],
    startedAt: null,
    result: null,
  };
}

export default function useRecognition() {
  const [session, setSession] = useState(createInitialSession);

  function startRecognition(systemId = "hi-lo", cardCount = 20) {
    const system = getCountingSystem(systemId);

    if (!system) {
      throw new Error("Sistema di conteggio non valido.");
    }

    const sequence = createTrainingSequence(
      cardCount,
      Math.ceil(cardCount / 52),
    );

    setSession({
      ...createInitialSession(),
      status: "playing",
      systemId,
      sequence,
      startedAt: Date.now(),
    });
  }

  function submitAnswer(value) {
    setSession((prev) => {
      if (prev.status !== "playing" || prev.selectedAnswer !== null) {
        return prev;
      }

      const system = getCountingSystem(prev.systemId);

      const availableValues = Object.values(system.values);

      if (!availableValues.includes(value)) {
        return prev;
      }

      const card = prev.sequence[prev.currentIndex];

      const correctAnswer = getCardValue(card, prev.systemId);

      const entry = {
        card,
        position: prev.currentIndex + 1,
        userAnswer: value,
        correctAnswer,
        isCorrect: value === correctAnswer,
      };

      return {
        ...prev,
        selectedAnswer: value,
        answers: [...prev.answers, entry],
      };
    });
  }

  function nextCard() {
    const now = Date.now();

    setSession((prev) => {
      if (prev.status !== "playing" || prev.selectedAnswer === null) {
        return prev;
      }

      const isLastCard = prev.currentIndex === prev.sequence.length - 1;

      if (!isLastCard) {
        return {
          ...prev,
          currentIndex: prev.currentIndex + 1,
          selectedAnswer: null,
        };
      }

      const correctAnswers = prev.answers.filter(
        (entry) => entry.isCorrect,
      ).length;

      const totalCards = prev.sequence.length;

      const accuracy = Math.round((correctAnswers / totalCards) * 100);

      return {
        ...prev,
        status: "finished",
        result: {
          type: "recognition",
          systemId: prev.systemId,
          totalCards,
          correctAnswers,
          incorrectAnswers: totalCards - correctAnswers,
          accuracy,
          passed: correctAnswers / totalCards >= 0.9,
          duration: Math.max(0, now - prev.startedAt),
          completedAt: new Date(now).toISOString(),
          history: prev.answers,
        },
      };
    });
  }

  function resetRecognition() {
    setSession(createInitialSession());
  }

  const currentCard =
    session.status === "playing"
      ? session.sequence[session.currentIndex]
      : null;

  const correctValue =
    currentCard && session.selectedAnswer !== null
      ? getCardValue(currentCard, session.systemId)
      : null;

  const correctAnswers = session.answers.filter(
    (entry) => entry.isCorrect,
  ).length;

  return {
    status: session.status,
    currentCard,
    currentIndex: session.currentIndex,
    totalCards: session.sequence.length,
    answeredCards: session.answers.length,
    selectedAnswer: session.selectedAnswer,
    correctValue,
    correctAnswers,
    result: session.result,

    startRecognition,
    submitAnswer,
    nextCard,
    resetRecognition,
  };
}
