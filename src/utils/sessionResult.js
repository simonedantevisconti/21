import { getLevel } from "../data/levels.js";

const SYSTEM_IDS = ["hi-lo", "hi-opt-1", "hi-opt-2", "zen-count"];

export function createSessionResult(systemId, levelId, result, sessionId) {
  const level = getLevel(levelId);

  if (
    !level ||
    !result ||
    !sessionId ||
    !SYSTEM_IDS.includes(systemId) ||
    result.systemId !== systemId
  ) {
    throw new Error("Risultato allenamento non valido.");
  }

  let total;
  let correct;
  let passed;

  if (level.type === "recognition") {
    total = result.totalCards;
    correct = result.correctAnswers;
    passed = result.passed === true;
  } else if (level.type === "running-count") {
    total = result.checkpointStats?.total ?? 1;

    correct = result.checkpointStats?.correct ?? (result.isCorrect ? 1 : 0);

    passed = result.isCorrect === true;
  } else {
    total = result.total;
    correct = result.correct;
    passed = result.passed === true;
  }

  if (
    !Number.isInteger(total) ||
    total <= 0 ||
    !Number.isInteger(correct) ||
    correct < 0 ||
    correct > total
  ) {
    throw new Error("Statistiche allenamento non valide.");
  }

  const session = {
    sessionId,
    schemaVersion: 1,

    mode: "course",

    systemId,
    levelId,
    levelTitle: level.title,
    type: level.type,

    total,
    correct,
    incorrect: total - correct,

    accuracy: Math.round((correct / total) * 100),
    passed,

    duration: Number.isFinite(result.duration)
      ? Math.max(0, result.duration)
      : null,

    speedId: result.speedId ?? null,

    cardCount: result.cardCount ?? result.totalCards ?? null,

    deckCount: result.deckCount ?? null,

    completedAt: result.completedAt ?? new Date().toISOString(),
  };

  if (level.type === "table-simulation") {
    session.simulation = {
      rounds: total,

      finalCredits: Number.isFinite(result.finalCredits)
        ? result.finalCredits
        : null,
    };
  }

  return session;
}
