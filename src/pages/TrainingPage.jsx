import { useState } from "react";

import CardRecognition from "../components/CardRecognition";
import RunningCountExercise from "../components/RunningCountExercise";
import DeckEstimationExercise from "../components/DeckEstimationExercise";
import TrueCountExercise from "../components/TrueCountExercise";
import CombinedCountExercise from "../components/CombinedCountExercise";
import BlackjackQuizExercise from "../components/BlackjackQuizExercise";
import ProbabilityQuizExercise from "../components/ProbabilityQuizExercise";
import TableSimulationExercise from "../components/TableSimulationExercise";

import ProgressSyncStatus from "../components/ProgressSyncStatus";

import useAuth from "../hooks/useAuth";

import { getLevel } from "../data/levels";

import { createSessionResult } from "../utils/sessionResult";

import { saveFreeTrainingSession } from "../firebase/sessionService";

import "../styles/training-page.css";

const SYSTEMS = [
  { id: "hi-lo", name: "Hi-Lo" },
  { id: "hi-opt-1", name: "Hi-Opt I" },
  { id: "hi-opt-2", name: "Hi-Opt II" },
  { id: "zen-count", name: "Zen Count" },
];

const EXERCISES = [
  {
    id: "recognition",
    title: "Riconoscimento carte",
    description: "Associa ogni carta al suo valore.",
    icon: "♠",
    levelId: 1,
    component: CardRecognition,
  },
  {
    id: "running-count",
    title: "Running Count",
    description: "Mantieni il conteggio delle carte.",
    icon: "±",
    levelId: 2,
    component: RunningCountExercise,
  },
  {
    id: "deck-estimation",
    title: "Stima dei mazzi",
    description: "Stima le carte ancora disponibili.",
    icon: "▤",
    levelId: 11,
    component: DeckEstimationExercise,
  },
  {
    id: "true-count",
    title: "True Count",
    description: "Esercitati con il calcolo del True Count.",
    icon: "÷",
    levelId: 12,
    component: TrueCountExercise,
  },
  {
    id: "combined-count",
    title: "Conteggio combinato",
    description: "Combina le competenze di conteggio.",
    icon: "Σ",
    levelId: 13,
    component: CombinedCountExercise,
  },
  {
    id: "basic-strategy",
    title: "Regole del blackjack",
    description: "Ripassa le regole e le azioni.",
    icon: "♣",
    levelId: 14,
    component: BlackjackQuizExercise,
  },
  {
    id: "betting-theory",
    title: "Probabilità",
    description: "Studia probabilità e pagamenti virtuali.",
    icon: "%",
    levelId: 15,
    component: ProbabilityQuizExercise,
  },
  {
    id: "table-simulation",
    title: "Simulazione tavolo",
    description: "Allenati al tavolo virtuale.",
    icon: "♦",
    levelId: 16,
    component: TableSimulationExercise,
  },
];

export default function TrainingPage() {
  const { user } = useAuth();

  const [systemId, setSystemId] = useState("hi-lo");
  const [exerciseId, setExerciseId] = useState("running-count");

  const [deckCount, setDeckCount] = useState(1);
  const [cardCount, setCardCount] = useState(52);
  const [recognitionCount, setRecognitionCount] = useState(20);

  const [checkpoints, setCheckpoints] = useState(true);

  const [activeTraining, setActiveTraining] = useState(null);

  const [formError, setFormError] = useState("");

  const [pendingWrites, setPendingWrites] = useState(0);
  const [failedSessions, setFailedSessions] = useState([]);
  const [saveError, setSaveError] = useState("");

  const saving = pendingWrites > 0;

  const selectedExercise = EXERCISES.find(
    (exercise) => exercise.id === exerciseId,
  );

  function handleDeckChange(value) {
    const nextDeckCount = Number(value);

    setDeckCount(nextDeckCount);
    setCardCount(nextDeckCount * 52);
  }

  function handleStart() {
    setFormError("");

    const exercise = selectedExercise;

    const baseLevel = getLevel(exercise.levelId);

    let level = {
      ...baseLevel,
      stars: false,
    };

    if (exercise.id === "running-count") {
      const cards = Number(cardCount);

      if (!Number.isInteger(cards) || cards < 10 || cards > deckCount * 52) {
        setFormError(`Inserisci da 10 a ${deckCount * 52} carte.`);

        return;
      }

      level = {
        ...level,
        title: "Running Count",
        description: "Allenamento libero personalizzato.",
        cardCount: cards,
        deckCount,
        checkpoints: checkpoints && cards >= 52,
      };
    }

    if (exercise.id === "recognition") {
      const cards = Number(recognitionCount);

      if (!Number.isInteger(cards) || cards < 10 || cards > 416) {
        setFormError("Inserisci un numero di carte da 10 a 416.");

        return;
      }

      level = {
        ...level,
        cardCount: cards,
      };
    }

    setActiveTraining({
      systemId,
      exercise,
      level,
    });

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }

  async function persistSession(session) {
    setPendingWrites((previous) => previous + 1);

    try {
      await saveFreeTrainingSession(user.uid, session);

      return true;
    } catch (error) {
      console.error("Errore salvataggio allenamento:", error);

      setFailedSessions((previous) =>
        previous.some((item) => item.sessionId === session.sessionId)
          ? previous
          : [...previous, session],
      );

      return false;
    } finally {
      setPendingWrites((previous) => Math.max(0, previous - 1));
    }
  }

  function handleExerciseResult(result) {
    if (!activeTraining || !result) return;

    try {
      const session = {
        ...createSessionResult(
          activeTraining.systemId,
          activeTraining.exercise.levelId,
          result,
          result.sessionId,
        ),

        mode: "free",
        levelId: null,
        levelTitle: activeTraining.exercise.title,
      };

      return persistSession(session);
    } catch (error) {
      console.error("Risultato allenamento non valido:", error);

      setSaveError("Impossibile elaborare il risultato.");
    }
  }

  async function retrySaving() {
    const sessions = [...failedSessions];

    setFailedSessions([]);

    for (const session of sessions) {
      await persistSession(session);
    }
  }

  function handleBack() {
    if (saving || failedSessions.length > 0) return;

    setActiveTraining(null);
    setSaveError("");

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }

  if (activeTraining) {
    const Exercise = activeTraining.exercise.component;

    return (
      <div className="counting-system container">
        <div className="free-training-banner">ALLENAMENTO LIBERO</div>

        <ProgressSyncStatus
          saving={saving}
          fromCache={false}
          error={
            failedSessions.length > 0 ? "Allenamento non salvato. Riprova." : ""
          }
          onRetry={retrySaving}
        />

        {saveError && (
          <p className="free-training-error" role="alert">
            {saveError}
          </p>
        )}

        <Exercise
          systemId={activeTraining.systemId}
          level={activeTraining.level}
          cardCount={activeTraining.level.cardCount}
          earnedStars={[]}
          freeMode
          onBack={handleBack}
          onComplete={handleExerciseResult}
        />
      </div>
    );
  }

  return (
    <div className="free-training container">
      <header className="free-training-intro">
        <span className="free-training-eyebrow">21 — COUNTING ACADEMY</span>

        <h1>Allenamento libero</h1>

        <p>Personalizza il tuo allenamento senza vincoli di progressione.</p>
      </header>

      <section className="free-training-panel">
        <h2>Sistema di conteggio</h2>

        <div className="free-training-systems">
          {SYSTEMS.map((system) => (
            <button
              key={system.id}
              type="button"
              aria-pressed={systemId === system.id}
              className={[
                "free-training-system",
                systemId === system.id ? "active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => setSystemId(system.id)}
            >
              {system.name}
            </button>
          ))}
        </div>
      </section>

      <section className="free-training-panel">
        <h2>Tipo di esercizio</h2>

        <div className="free-training-exercises">
          {EXERCISES.map((exercise) => (
            <button
              key={exercise.id}
              type="button"
              aria-pressed={exerciseId === exercise.id}
              className={[
                "free-training-exercise",
                exerciseId === exercise.id ? "active" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => {
                setExerciseId(exercise.id);
                setFormError("");
              }}
            >
              <span className="free-training-icon">{exercise.icon}</span>

              <span className="free-training-details">
                <strong>{exercise.title}</strong>

                <small>{exercise.description}</small>
              </span>

              <span className="free-training-radio" />
            </button>
          ))}
        </div>
      </section>

      <section className="free-training-panel">
        <h2>Configurazione</h2>

        {exerciseId === "running-count" && (
          <>
            <div className="free-training-field">
              <label htmlFor="training-decks">Numero di mazzi</label>

              <select
                id="training-decks"
                value={deckCount}
                onChange={(event) => handleDeckChange(event.target.value)}
              >
                {Array.from({ length: 8 }, (_, index) => index + 1).map(
                  (count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? "mazzo" : "mazzi"}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="free-training-field">
              <label htmlFor="training-cards">Numero di carte</label>

              <input
                id="training-cards"
                type="number"
                min="10"
                max={deckCount * 52}
                value={cardCount}
                onChange={(event) => setCardCount(event.target.value)}
              />

              <small>Massimo {deckCount * 52} carte.</small>
            </div>

            <label className="free-training-checkbox">
              <input
                type="checkbox"
                checked={checkpoints}
                disabled={Number(cardCount) < 52}
                onChange={(event) => setCheckpoints(event.target.checked)}
              />
              Attiva checkpoint intermedi
            </label>

            <p className="free-training-note">
              Potrai selezionare la velocità prima di avviare l'esercizio.
            </p>
          </>
        )}

        {exerciseId === "recognition" && (
          <div className="free-training-field">
            <label htmlFor="recognition-cards">Numero di carte</label>

            <input
              id="recognition-cards"
              type="number"
              min="10"
              max="416"
              value={recognitionCount}
              onChange={(event) => setRecognitionCount(event.target.value)}
            />
          </div>
        )}

        {!["recognition", "running-count"].includes(exerciseId) && (
          <p className="free-training-note">
            L'esercizio utilizzerà la configurazione standard del corso, senza
            requisiti di accesso.
          </p>
        )}
      </section>

      {formError && (
        <p className="free-training-error" role="alert">
          {formError}
        </p>
      )}

      <button
        type="button"
        className="btn btn-primary free-training-start"
        onClick={handleStart}
      >
        Inizia allenamento
      </button>

      <p className="free-training-footer">
        I risultati verranno salvati nelle tue statistiche. Gli allenamenti
        liberi non assegnano stelle e non sbloccano livelli.
      </p>
    </div>
  );
}
