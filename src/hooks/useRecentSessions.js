import { useEffect, useState } from "react";

import useAuth from "./useAuth";

import { subscribeToRecentSessions } from "../firebase/sessionService";

export default function useRecentSessions(maximum = 20) {
  const { user } = useAuth();

  const uid = user?.uid;

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!uid) return;

    return subscribeToRecentSessions(
      uid,
      (nextSessions) => {
        setSessions(nextSessions);
        setLoading(false);
        setError("");
      },
      (firebaseError) => {
        console.error("Errore caricamento sessioni:", firebaseError);

        setError("Impossibile caricare gli allenamenti.");

        setLoading(false);
      },
      maximum,
    );
  }, [uid, maximum]);

  return {
    sessions,
    loading,
    error,
  };
}
