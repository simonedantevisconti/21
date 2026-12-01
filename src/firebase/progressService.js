import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./config";

import { createCourseProgress } from "../utils/courseProgress";

import { COURSE_LEVELS, STAR_SPEEDS } from "../data/levels";

const SYSTEM_IDS = ["hi-lo", "hi-opt-1", "hi-opt-2", "zen-count"];

function getProgressReference(uid, systemId) {
  if (!uid) {
    throw new Error("Utente non autenticato.");
  }

  if (!SYSTEM_IDS.includes(systemId)) {
    throw new Error("Sistema di conteggio non valido.");
  }

  return doc(db, "users", uid, "progress", systemId);
}

export function normalizeCourseProgress(data) {
  if (!data) {
    return createCourseProgress();
  }

  const completedLevels = COURSE_LEVELS.filter(
    (level) =>
      Array.isArray(data.completedLevels) &&
      data.completedLevels.includes(level.id),
  ).map((level) => level.id);

  const stars = {};

  for (const level of COURSE_LEVELS) {
    if (!level.stars) continue;

    const savedStars = data.stars?.[level.id];

    if (!Array.isArray(savedStars)) continue;

    const validStars = STAR_SPEEDS.filter((speedId) =>
      savedStars.includes(speedId),
    );

    if (validStars.length > 0) {
      stars[level.id] = validStars;
    }
  }

  return {
    completedLevels,
    stars,
  };
}

export function subscribeToCourseProgress(uid, systemId, onProgress, onError) {
  const reference = getProgressReference(uid, systemId);

  return onSnapshot(
    reference,
    { includeMetadataChanges: true },
    (snapshot) => {
      onProgress(normalizeCourseProgress(snapshot.data()), {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      });
    },
    onError,
  );
}

export async function updateCourseProgress(uid, systemId, updater) {
  const reference = getProgressReference(uid, systemId);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(reference);

    const previous = normalizeCourseProgress(snapshot.data());

    const next = normalizeCourseProgress(updater(previous));

    if (JSON.stringify(previous) === JSON.stringify(next)) {
      return previous;
    }

    transaction.set(
      reference,
      {
        ...next,
        systemId,
        schemaVersion: 1,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    return next;
  });
}
