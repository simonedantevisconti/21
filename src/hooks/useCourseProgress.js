import { useEffect, useState, useRef, useCallback } from "react";

import useAuth from "./useAuth";

import { createCourseProgress } from "../utils/courseProgress";

import { saveTrainingSession } from "../firebase/sessionService";

import {
  subscribeToCourseProgress,
  updateCourseProgress,
} from "../firebase/progressService";

export default function useCourseProgress(systemId) {
  const { user } = useAuth();

  const uid = user?.uid;

  const [progress, setProgress] = useState(createCourseProgress);

  const [loading, setLoading] = useState(true);
  const [readError, setReadError] = useState("");
  const [writeError, setWriteError] = useState("");
  const [pendingWrites, setPendingWrites] = useState(0);
  const [fromCache, setFromCache] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const failedUpdates = useRef([]);
  const active = useRef(false);

  useEffect(() => {
    active.current = true;

    if (!uid) return;

    const unsubscribe = subscribeToCourseProgress(
      uid,
      systemId,
      (nextProgress, metadata) => {
        if (!active.current) return;

        setProgress(nextProgress);
        setFromCache(metadata.fromCache);
        setReadError("");

        if (!metadata.fromCache) {
          setLoading(false);
        }
      },
      (error) => {
        if (!active.current) return;

        console.error("Errore caricamento progressi:", error);

        setReadError("Impossibile caricare i progressi.");

        setLoading(false);
      },
    );

    return () => {
      active.current = false;
      unsubscribe();
    };
  }, [uid, systemId, reloadKey]);

  const saveProgress = useCallback(
    async (updater, session = null) => {
      if (!uid) return false;

      setPendingWrites((previous) => previous + 1);

      try {
        if (session) {
          await saveTrainingSession(uid, session, updater);
        } else {
          await updateCourseProgress(uid, systemId, updater);
        }

        return true;
      } catch (error) {
        console.error("Errore salvataggio progressi:", error);

        failedUpdates.current.push({
          updater,
          session,
        });

        if (active.current) {
          setWriteError("Progressi non salvati. Riprova.");
        }

        return false;
      } finally {
        if (active.current) {
          setPendingWrites((previous) => Math.max(0, previous - 1));
        }
      }
    },
    [uid, systemId],
  );

  async function retrySaving() {
    const updates = [...failedUpdates.current];

    failedUpdates.current = [];

    setWriteError("");

    for (const update of updates) {
      await saveProgress(update.updater, update.session);
    }
  }

  function retryLoading() {
    setLoading(true);
    setReadError("");
    setReloadKey((previous) => previous + 1);
  }

  return {
    progress,
    loading,
    saving: pendingWrites > 0,
    fromCache,
    readError,
    writeError,
    saveProgress,
    retrySaving,
    retryLoading,
  };
}
