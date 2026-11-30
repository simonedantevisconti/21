import { useState, useEffect, useCallback } from "react";

import { createTrainingSequence } from "../utils/deck";

import { evaluateAnswer, getCountHistory } from "../utils/counting";

import {
  createCheckpoints,
  isCheckpoint,
  getCheckpointStatistics,
} from "../utils/checkpoints";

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

    checkpoints: [],
    checkpointAnswers: [],
    answerDuration: 0,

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
      checkpointsEnabled = false,
    } = {}) => {
      const speed = getTrainingSpeed(speedId);

      const system = getCountingSystem(systemId);

      if (!speed || !system) {
        throw new Error("Configurazione non valida.");
      }

      const sequence = createTrainingSequence(cardCount, deckCount);

      const checkpoints = checkpointsEnabled
        ? createCheckpoints(cardCount)
        : [];

      setSession({
        ...createInitialSession(),

        status: "countdown",
        sequence,
        checkpoints,

        config: {
          systemId,
          speedId,
          cardCount,
          deckCount,
          checkpointsEnabled,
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

      const position = prev.currentIndex + 1;

      const isLastCard = position >= prev.sequence.length;

      const reachedCheckpoint = isCheckpoint(prev.checkpoints, position);

      if (isLastCard || reachedCheckpoint) {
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

  /* Initial countdown */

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

  /* Automatic cards */

  useEffect(() => {
    if (session.status !== "playing" || session.config?.delay == null) {
      return;
    }

    const timer = setTimeout(nextCard, session.config.delay);

    return () => clearTimeout(timer);
  }, [session.status, session.currentIndex, session.config, nextCard]);

  /* Pause */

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

  /* Resume */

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

  /* Checkpoint and final answer */

  const submitAnswer = useCallback((answer) => {
    const now = Date.now();

    setSession((prev) => {
      if (prev.status !== "answering") {
        return prev;
      }

      const position = prev.currentIndex + 1;

      const visibleCards = prev.sequence.slice(0, position);

      const evaluation = evaluateAnswer(
        answer,
        visibleCards,
        prev.config.systemId,
      );

      const responseDuration = now - prev.answeringAt;

      const isFinal = position === prev.sequence.length;

      const checkpointAnswer = {
        position,

        userAnswer: evaluation.userAnswer,

        correctAnswer: evaluation.correctAnswer,

        isCorrect: evaluation.isCorrect,

        difference: evaluation.difference,

        duration: responseDuration,

        isFinal,
      };

      const answers = [...prev.checkpointAnswers, checkpointAnswer];

      const totalAnswerDuration = prev.answerDuration + responseDuration;

      if (!isFinal) {
        return {
          ...prev,

          status: "playing",

          currentIndex: prev.currentIndex + 1,

          checkpointAnswers: answers,

          answerDuration: totalAnswerDuration,

          answeringAt: null,
        };
      }

      const checkpointStats = getCheckpointStatistics(answers);

      const history = getCountHistory(prev.sequence, prev.config.systemId);

      const duration = Math.max(0, now - prev.startedAt - prev.pausedDuration);

      return {
        ...prev,

        status: "finished",

        checkpointAnswers: answers,

        answerDuration: totalAnswerDuration,

        result: {
          ...evaluation,

          isCorrect: checkpointStats.allCorrect,

          finalAnswerCorrect: evaluation.isCorrect,

          speedId: prev.config.speedId,

          deckCount: prev.config.deckCount,

          duration,

          answerDuration: totalAnswerDuration,

          completedAt: new Date(now).toISOString(),

          history,

          checkpointsEnabled: prev.config.checkpointsEnabled,

          checkpoints: prev.checkpoints,

          checkpointAnswers: answers,

          checkpointStats,
        },
      };
    });
  }, []);

  /* Reset */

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
      : session.status === "finished"
        ? totalCards
        : session.currentIndex + 1;

  const isIntermediateAnswer =
    session.status === "answering" && cardsSeen < totalCards;

  return {
    status: session.status,

    countdown: session.countdown,

    currentCard,

    currentIndex: session.currentIndex,

    cardsSeen,
    totalCards,

    config: session.config,
    result: session.result,

    checkpoints: session.checkpoints,

    checkpointAnswers: session.checkpointAnswers,

    checkpointCount: session.checkpoints.length,

    checkpointNumber: session.checkpointAnswers.length + 1,

    isIntermediateAnswer,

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
