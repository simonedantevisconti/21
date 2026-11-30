import { COURSE_LEVELS, STAR_SPEEDS } from "../data/levels.js";

/* ========================================
   INITIAL PROGRESS
======================================== */

export function createCourseProgress() {
  return {
    completedLevels: [],
    stars: {},
  };
}

/* ========================================
   LEVEL STATUS
======================================== */

export function isLevelCompleted(progress, levelId) {
  return progress.completedLevels.includes(levelId);
}

export function isLevelUnlocked(progress, levelId) {
  const index = COURSE_LEVELS.findIndex((level) => level.id === levelId);

  if (index === -1) return false;

  if (index === 0) return true;

  const previousLevel = COURSE_LEVELS[index - 1];

  return isLevelCompleted(progress, previousLevel.id);
}

export function getLevelStatus(level, progress) {
  if (isLevelCompleted(progress, level.id)) {
    return "completed";
  }

  if (!isLevelUnlocked(progress, level.id)) {
    return "locked";
  }

  if (!level.available) {
    return "coming-soon";
  }

  return "available";
}

/* ========================================
   COMPLETE LEVEL
======================================== */

export function completeLevel(progress, levelId) {
  const level = COURSE_LEVELS.find((item) => item.id === levelId);

  if (
    !level ||
    !level.available ||
    !isLevelUnlocked(progress, levelId) ||
    isLevelCompleted(progress, levelId)
  ) {
    return progress;
  }

  return {
    ...progress,

    completedLevels: [...progress.completedLevels, levelId],
  };
}

/* ========================================
   LEVEL STARS
======================================== */

export function getLevelStars(progress, levelId) {
  return progress.stars[levelId] || [];
}

export function awardLevelStar(progress, levelId, speedId) {
  const level = COURSE_LEVELS.find((item) => item.id === levelId);

  if (
    !level ||
    !level.available ||
    !level.stars ||
    !isLevelUnlocked(progress, levelId) ||
    !STAR_SPEEDS.includes(speedId)
  ) {
    return progress;
  }

  const currentStars = getLevelStars(progress, levelId);

  if (currentStars.includes(speedId)) {
    return progress;
  }

  return {
    ...progress,

    stars: {
      ...progress.stars,

      [levelId]: [...currentStars, speedId],
    },
  };
}

/* ========================================
   COURSE STATISTICS
======================================== */

export function getCourseStatistics(progress) {
  const totalLevels = COURSE_LEVELS.length;

  const completedLevels = COURSE_LEVELS.filter((level) =>
    isLevelCompleted(progress, level.id),
  ).length;

  const percentage = Math.round((completedLevels / totalLevels) * 100);

  const starLevels = COURSE_LEVELS.filter((level) => level.stars);

  const totalStars = starLevels.length * STAR_SPEEDS.length;

  const earnedStars = starLevels.reduce(
    (total, level) =>
      total +
      STAR_SPEEDS.filter((speedId) =>
        getLevelStars(progress, level.id).includes(speedId),
      ).length,
    0,
  );

  return {
    totalLevels,
    completedLevels,
    percentage,
    totalStars,
    earnedStars,
  };
}

/* ========================================
   CHECKPOINT VALIDATION
======================================== */

function validateCheckpointResult(level, result) {
  const expectedCheckpoints = Math.floor(level.cardCount / 52) * 2;

  const checkpoints = result.checkpoints;

  const answers = result.checkpointAnswers;

  if (
    result.checkpointsEnabled !== true ||
    !Array.isArray(checkpoints) ||
    checkpoints.length !== expectedCheckpoints ||
    !Array.isArray(answers) ||
    answers.length !== expectedCheckpoints + 1 ||
    result.checkpointStats?.allCorrect !== true
  ) {
    return false;
  }

  const validCheckpoints = checkpoints.every(
    (position, index) =>
      Number.isInteger(position) &&
      position > 0 &&
      position < level.cardCount &&
      (index === 0 || position > checkpoints[index - 1]),
  );

  if (!validCheckpoints) {
    return false;
  }

  const expectedPositions = [...checkpoints, level.cardCount];

  const validAnswers = answers.every((entry, index) => {
    if (
      !entry ||
      entry.isCorrect !== true ||
      !Number.isSafeInteger(entry.userAnswer) ||
      !Number.isSafeInteger(entry.correctAnswer) ||
      entry.userAnswer !== entry.correctAnswer
    ) {
      return false;
    }

    const expectedPosition = expectedPositions[index];

    const shouldBeFinal = index === answers.length - 1;

    return (
      entry.position === expectedPosition && entry.isFinal === shouldBeFinal
    );
  });

  if (!validAnswers) {
    return false;
  }

  const finalAnswer = answers[answers.length - 1];

  if (
    finalAnswer.userAnswer !== result.userAnswer ||
    finalAnswer.correctAnswer !== result.correctAnswer
  ) {
    return false;
  }

  return true;
}

/* ========================================
   RUNNING COUNT RESULTS
======================================== */

export function registerRunningCountResult(progress, levelId, result) {
  const level = COURSE_LEVELS.find((item) => item.id === levelId);

  // Validate level and result.

  if (
    !level ||
    !level.available ||
    level.type !== "running-count" ||
    !isLevelUnlocked(progress, levelId) ||
    !result ||
    result.isCorrect !== true ||
    !Number.isSafeInteger(result.userAnswer) ||
    !Number.isSafeInteger(result.correctAnswer) ||
    result.userAnswer !== result.correctAnswer ||
    result.cardCount !== level.cardCount ||
    result.deckCount !== level.deckCount
  ) {
    return progress;
  }

  // Validate every checkpoint when required.

  if (level.checkpoints && !validateCheckpointResult(level, result)) {
    return progress;
  }

  const speedId = result.speedId;

  // Manual mode does not award stars.

  if (!STAR_SPEEDS.includes(speedId)) {
    return progress;
  }

  // Award the star for the selected speed.

  let updatedProgress = awardLevelStar(progress, levelId, speedId);

  // Easy unlocks the next level.

  if (speedId === "easy") {
    updatedProgress = completeLevel(updatedProgress, levelId);
  }

  return updatedProgress;
}
