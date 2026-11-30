import { COURSE_LEVELS, STAR_SPEEDS } from "../data/levels.js";

export function createCourseProgress() {
  return {
    completedLevels: [],
    stars: {},
  };
}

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

export function registerRunningCountResult(progress, levelId, result) {
  const level = COURSE_LEVELS.find((item) => item.id === levelId);

  if (
    !level ||
    !level.available ||
    level.type !== "running-count" ||
    !isLevelUnlocked(progress, levelId) ||
    !result ||
    result.isCorrect !== true ||
    result.userAnswer !== result.correctAnswer ||
    result.cardCount !== level.cardCount ||
    result.deckCount !== level.deckCount
  ) {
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
