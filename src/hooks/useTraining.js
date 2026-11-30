import { useState, useEffect, useCallback } from "react";

import { createTrainingSequence } from "../utils/deck";

import { evaluateAnswer, getCountHistory } from "../utils/counting";

import { getTrainingSpeed } from "../data/speeds";

import { getCountingSystem } from "../data/countingSystems";

function createInitialSession() {
  return {
    status: "idle",
    sequence: [],
    currentIndex: 0,
    countdown: 3,
    config: null,
    result: null,
    startedAt: null,
    answeringAt: null,
    pausedAt: null,
    pausedDuration: 0,
  };
}

export default function useTraining() {
  const [session, setSession] = useState(createInitialSession);

  const startTraining = useCallback(
    ({
      systemId = "hi-lo",
      speedId = "easy",
      cardCount = 10,
      deckCount = 1,
    } = {}) => {
      const speed = getTrainingSpeed(speedId);
      const system = getCountingSystem(systemId);

      if (!speed || !system) {
        throw new Error("Configurazione non valida.");
      }

      const sequence = createTrainingSequence(cardCount, deckCount);

      setSession({
        ...createInitialSession(),
        status: "countdown",
        sequence,
        config: {
          systemId,
          speedId,
          cardCount,
          deckCount,
          delay: speed.delay,
        },
      });
    },
    [],
  );

  const nextCard = useCallback(() => {
    const now = Date.now();

    setSession((prev) => {
      if (prev.status !== "playing") {
        return prev;
      }

      const isLastCard = prev.currentIndex >= prev.sequence.length - 1;

      if (isLastCard) {
        return {
          ...prev,
          status: "answering",
          answeringAt: now,
        };
      }

      return {
        ...prev,
        currentIndex: prev.currentIndex + 1,
      };
    });
  }, []);

  // Countdown iniziale

  useEffect(() => {
    if (session.status !== "countdown") {
      return;
    }

    const timer = setTimeout(() => {
      const now = Date.now();

      setSession((prev) => {
        if (prev.status !== "countdown") {
          return prev;
        }

        if (prev.countdown <= 1) {
          return {
            ...prev,
            countdown: 0,
            status: "playing",
            startedAt: now,
          };
        }

        return {
          ...prev,
          countdown: prev.countdown - 1,
        };
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [session.status, session.countdown]);

  // Scorrimento automatico

  useEffect(() => {
    if (session.status !== "playing" || session.config?.delay == null) {
      return;
    }

    const timer = setTimeout(nextCard, session.config.delay);

    return () => clearTimeout(timer);
  }, [session.status, session.currentIndex, session.config, nextCard]);

  const pauseTraining = useCallback(() => {
    const now = Date.now();

    setSession((prev) => {
      if (prev.status !== "playing") {
        return prev;
      }

      return {
        ...prev,
        status: "paused",
        pausedAt: now,
      };
    });
  }, []);

  const resumeTraining = useCallback(() => {
    const now = Date.now();

    setSession((prev) => {
      if (prev.status !== "paused") {
        return prev;
      }

      return {
        ...prev,
        status: "playing",
        pausedDuration: prev.pausedDuration + (now - prev.pausedAt),
        pausedAt: null,
      };
    });
  }, []);

  const submitAnswer = useCallback((answer) => {
    const now = Date.now();

    setSession((prev) => {
      if (prev.status !== "answering") {
        return prev;
      }

      const evaluation = evaluateAnswer(
        answer,
        prev.sequence,
        prev.config.systemId,
      );

      const history = getCountHistory(prev.sequence, prev.config.systemId);

      const duration = Math.max(0, now - prev.startedAt - prev.pausedDuration);

      return {
        ...prev,
        status: "finished",
        result: {
          ...evaluation,
          speedId: prev.config.speedId,
          deckCount: prev.config.deckCount,
          duration,
          answerDuration: now - prev.answeringAt,
          completedAt: new Date(now).toISOString(),
          history,
        },
      };
    });
  }, []);

  const resetTraining = useCallback(() => {
    setSession(createInitialSession());
  }, []);

  const currentCard =
    session.status === "playing"
      ? session.sequence[session.currentIndex]
      : null;

  const totalCards = session.sequence.length;

  const cardsSeen =
    session.status === "idle" || session.status === "countdown"
      ? 0
      : session.status === "answering" || session.status === "finished"
        ? totalCards
        : session.currentIndex + 1;

  return {
    status: session.status,
    countdown: session.countdown,
    currentCard,
    currentIndex: session.currentIndex,
    cardsSeen,
    totalCards,
    config: session.config,
    result: session.result,

    isIdle: session.status === "idle",
    isPlaying: session.status === "playing",
    isPaused: session.status === "paused",
    isFinished: session.status === "finished",

    startTraining,
    nextCard,
    pauseTraining,
    resumeTraining,
    submitAnswer,
    resetTraining,
  };
}
