import { useEffect, useMemo, useState } from "react";

import { collection, onSnapshot } from "firebase/firestore";

import useAuth from "./useAuth";

import { db } from "../firebase/config";

import { normalizeCourseProgress } from "../firebase/progressService";

import { calculateDashboardStatistics } from "../utils/dashboardStatistics";

export default function useDashboardStatistics() {
  const { user } = useAuth();

  const uid = user?.uid;

  const [sessions, setSessions] = useState([]);
  const [progress, setProgress] = useState({});

  const [sessionsLoading, setSessionsLoading] = useState(true);

  const [progressLoading, setProgressLoading] = useState(true);

  const [sessionsError, setSessionsError] = useState("");

  const [progressError, setProgressError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!uid) return;

    const sessionsReference = collection(db, "users", uid, "sessions");

    const progressReference = collection(db, "users", uid, "progress");

    const unsubscribeSessions = onSnapshot(
      sessionsReference,
      { includeMetadataChanges: true },
      (snapshot) => {
        setSessions(
          snapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id,
          })),
        );

        setSessionsError("");

        if (!snapshot.metadata.fromCache) {
          setSessionsLoading(false);
        }
      },
      (error) => {
        console.error("Errore caricamento allenamenti:", error);

        setSessionsError("Impossibile caricare gli allenamenti.");

        setSessionsLoading(false);
      },
    );

    const unsubscribeProgress = onSnapshot(
      progressReference,
      { includeMetadataChanges: true },
      (snapshot) => {
        const nextProgress = {};

        snapshot.docs.forEach((document) => {
          nextProgress[document.id] = normalizeCourseProgress(document.data());
        });

        setProgress(nextProgress);
        setProgressError("");

        if (!snapshot.metadata.fromCache) {
          setProgressLoading(false);
        }
      },
      (error) => {
        console.error("Errore caricamento progressi:", error);

        setProgressError("Impossibile caricare i progressi.");

        setProgressLoading(false);
      },
    );

    return () => {
      unsubscribeSessions();
      unsubscribeProgress();
    };
  }, [uid, reloadKey]);

  const statistics = useMemo(
    () => calculateDashboardStatistics(sessions, progress),
    [sessions, progress],
  );

  function retry() {
    setSessionsLoading(true);
    setProgressLoading(true);

    setSessionsError("");
    setProgressError("");

    setReloadKey((previous) => previous + 1);
  }

  return {
    statistics,

    loading: sessionsLoading || progressLoading,

    error: sessionsError || progressError,

    retry,
  };
}
