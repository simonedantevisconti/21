import {
  collection,
  doc,
  query,
  orderBy,
  limit,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./config";

import { normalizeCourseProgress } from "./progressService";

export async function saveTrainingSession(uid, session, updater) {
  if (!uid || !session?.sessionId) {
    throw new Error("Sessione non valida.");
  }

  const sessionReference = doc(db, "users", uid, "sessions", session.sessionId);

  const progressReference = doc(db, "users", uid, "progress", session.systemId);

  return runTransaction(db, async (transaction) => {
    const sessionSnapshot = await transaction.get(sessionReference);

    // Impedisce sessioni duplicate.
    if (sessionSnapshot.exists()) {
      return {
        saved: true,
        duplicate: true,
      };
    }

    const progressSnapshot = await transaction.get(progressReference);

    const previous = normalizeCourseProgress(progressSnapshot.data());

    const next = normalizeCourseProgress(updater(previous));

    transaction.set(sessionReference, {
      ...session,
      createdAt: serverTimestamp(),
    });

    if (JSON.stringify(previous) !== JSON.stringify(next)) {
      transaction.set(
        progressReference,
        {
          ...next,
          systemId: session.systemId,
          schemaVersion: 1,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }

    return {
      saved: true,
      duplicate: false,
    };
  });
}

export function subscribeToRecentSessions(
  uid,
  onSessions,
  onError,
  maximum = 20,
) {
  const reference = collection(db, "users", uid, "sessions");

  const sessionsQuery = query(
    reference,
    orderBy("createdAt", "desc"),
    limit(maximum),
  );

  return onSnapshot(
    sessionsQuery,
    (snapshot) => {
      const sessions = snapshot.docs.map((document) => ({
        ...document.data(),
        id: document.id,
      }));

      onSessions(sessions);
    },
    onError,
  );
}

export async function saveFreeTrainingSession(uid, session) {
  if (!uid || !session?.sessionId || session.mode !== "free") {
    throw new Error("Sessione libera non valida.");
  }

  const reference = doc(db, "users", uid, "sessions", session.sessionId);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(reference);

    if (snapshot.exists()) {
      return {
        saved: true,
        duplicate: true,
      };
    }

    transaction.set(reference, {
      ...session,
      createdAt: serverTimestamp(),
    });

    return {
      saved: true,
      duplicate: false,
    };
  });
}
