import { COUNTING_SYSTEM_LIST } from "../data/countingSystems.js";

import { createCourseProgress, getCourseStatistics } from "./courseProgress.js";

export function calculateDashboardStatistics(
  sessions = [],
  progressBySystem = {},
) {
  let totalAnswers = 0;
  let correctAnswers = 0;
  let cardsAnalyzed = 0;
  let totalDuration = 0;
  let passedSessions = 0;

  for (const session of sessions) {
    if (
      Number.isInteger(session.total) &&
      Number.isInteger(session.correct) &&
      session.total > 0 &&
      session.correct >= 0 &&
      session.correct <= session.total
    ) {
      totalAnswers += session.total;
      correctAnswers += session.correct;
    }

    if (Number.isFinite(session.cardCount) && session.cardCount > 0) {
      cardsAnalyzed += session.cardCount;
    }

    if (Number.isFinite(session.duration) && session.duration >= 0) {
      totalDuration += session.duration;
    }

    if (session.passed === true) {
      passedSessions += 1;
    }
  }

  const courses = COUNTING_SYSTEM_LIST.map((system) => {
    const progress = progressBySystem[system.id] || createCourseProgress();

    const statistics = getCourseStatistics(progress);

    return {
      id: system.id,
      name: system.name,
      ...statistics,
    };
  });

  return {
    totalSessions: sessions.length,

    passedSessions,

    failedSessions: sessions.length - passedSessions,

    accuracy:
      totalAnswers > 0 ? Math.round((correctAnswers / totalAnswers) * 100) : 0,

    totalAnswers,
    correctAnswers,
    cardsAnalyzed,
    totalDuration,

    completedLevels: courses.reduce(
      (total, course) => total + course.completedLevels,
      0,
    ),

    totalLevels: courses.reduce(
      (total, course) => total + course.totalLevels,
      0,
    ),

    earnedStars: courses.reduce(
      (total, course) => total + course.earnedStars,
      0,
    ),

    totalStars: courses.reduce((total, course) => total + course.totalStars, 0),

    courses,
  };
}

export function formatStudyTime(duration) {
  const totalSeconds = Math.floor(Math.max(0, duration) / 1000);

  const hours = Math.floor(totalSeconds / 3600);

  const minutes = Math.floor((totalSeconds % 3600) / 60);

  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }

  return `${seconds}s`;
}
