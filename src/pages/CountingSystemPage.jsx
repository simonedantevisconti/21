import { useState } from "react";
import { Link } from "react-router-dom";

import CountingTheory from "../components/CountingTheory";
import ProgressBar from "../components/ProgressBar";
import CardRecognition from "../components/CardRecognition";
import CoursePath from "../components/CoursePath";
import CourseStatistics from "../components/CourseStatistics";
import RunningCountExercise from "../components/RunningCountExercise";
import DeckEstimationExercise from "../components/DeckEstimationExercise";
import TrueCountExercise from "../components/TrueCountExercise";
import CombinedCountExercise from "../components/CombinedCountExercise";
import BlackjackQuizExercise from "../components/BlackjackQuizExercise";
import ProbabilityQuizExercise from "../components/ProbabilityQuizExercise";
import TableSimulationExercise from "../components/TableSimulationExercise";
import ProgressSyncStatus from "../components/ProgressSyncStatus";
import { createSessionResult } from "../utils/sessionResult";

import useCourseProgress from "../hooks/useCourseProgress";

import { getCountingSystem } from "../data/countingSystems";
import { getCountingTheory } from "../data/theory";
import { getLevel } from "../data/levels";

import {
  completeLevel,
  getCourseStatistics,
  isLevelUnlocked,
  getLevelStars,
  registerRunningCountResult,
} from "../utils/courseProgress";

import "../styles/counting-system.css";

const TABS = [
  {
    id: "theory",
    label: "Teoria",
    icon: "📖",
  },
  {
    id: "path",
    label: "Percorso",
    icon: "♠",
  },
  {
    id: "statistics",
    label: "Statistiche",
    icon: "▥",
  },
];

const QUIZ_COMPONENTS = {
  "deck-estimation": DeckEstimationExercise,
  "true-count": TrueCountExercise,
  "combined-count": CombinedCountExercise,
  "basic-strategy": BlackjackQuizExercise,
  "betting-theory": ProbabilityQuizExercise,
  "table-simulation": TableSimulationExercise,
};

export default function CountingSystemPage({ systemId }) {
  const [activeTab, setActiveTab] = useState("theory");

  const [activeLevelId, setActiveLevelId] = useState(null);

  const {
    progress,
    loading,
    saving,
    fromCache,
    readError,
    writeError,
    saveProgress,
    retrySaving,
    retryLoading,
  } = useCourseProgress(systemId);

  const system = getCountingSystem(systemId);
  const theory = getCountingTheory(systemId);

  const activeLevel = getLevel(activeLevelId);

  const statistics = getCourseStatistics(progress);

  if (!system || !theory) {
    return (
      <div className="container">
        <h1>Sistema non trovato</h1>

        <Link to="/">Torna alla homepage</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container progress-loading" role="status">
        <span className="progress-sync-spinner" />

        <h2>Caricamento progressi</h2>

        <p>Connessione al tuo percorso personale...</p>

        <Link to="/" className="btn btn-secondary">
          Torna alla homepage
        </Link>
      </div>
    );
  }

  if (readError) {
    return (
      <div className="container progress-loading">
        <h2>Errore di sincronizzazione</h2>

        <p>{readError}</p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={retryLoading}
        >
          Riprova
        </button>

        <Link to="/" className="btn btn-secondary">
          Torna alla homepage
        </Link>
      </div>
    );
  }

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }

  function changeTab(tabId) {
    if (saving || writeError) return;

    setActiveTab(tabId);
    setActiveLevelId(null);

    scrollToTop();
  }

  function openLevel(level) {
    if (
      saving ||
      writeError ||
      fromCache ||
      !level.available ||
      !isLevelUnlocked(progress, level.id)
    ) {
      return;
    }

    setActiveLevelId(level.id);

    scrollToTop();
  }

  function closeExercise() {
    if (saving || writeError) return;

    setActiveLevelId(null);
    setActiveTab("path");

    scrollToTop();
  }

  function handleExerciseResult(levelId, result) {
    const level = getLevel(levelId);

    if (
      !level ||
      !result ||
      !result.sessionId ||
      result.systemId !== systemId
    ) {
      return;
    }

    let session;

    try {
      session = createSessionResult(
        systemId,
        levelId,
        result,
        result.sessionId,
      );
    } catch (error) {
      console.error("Risultato non valido:", error);

      return;
    }

    if (level.type === "running-count") {
      return saveProgress(
        (previous) => registerRunningCountResult(previous, levelId, result),
        session,
      );
    }

    if (level.type === "recognition") {
      const passed =
        result.type === "recognition" &&
        result.passed === true &&
        result.totalCards === level.cardCount &&
        session.accuracy >= level.minimumAccuracy &&
        session.correct >=
          Math.ceil((session.total * level.minimumAccuracy) / 100);

      return saveProgress(
        (previous) => (passed ? completeLevel(previous, levelId) : previous),
        session,
      );
    }

    const passed =
      Boolean(QUIZ_COMPONENTS[level.type]) &&
      result.type === level.type &&
      result.levelId === levelId &&
      result.passed === true &&
      session.total === level.questionCount &&
      session.correct >=
        Math.ceil((level.questionCount * level.minimumAccuracy) / 100) &&
      session.accuracy >= level.minimumAccuracy;

    return saveProgress(
      (previous) => (passed ? completeLevel(previous, levelId) : previous),
      session,
    );
  }

  const syncStatus = (
    <ProgressSyncStatus
      saving={saving}
      fromCache={fromCache}
      error={writeError}
      onRetry={retrySaving}
    />
  );

  /* RICONOSCIMENTO */

  if (activeLevel?.type === "recognition") {
    return (
      <div className="counting-system container">
        {syncStatus}

        <CardRecognition
          systemId={systemId}
          cardCount={activeLevel.cardCount}
          onBack={closeExercise}
          onComplete={(result) => handleExerciseResult(activeLevel.id, result)}
        />
      </div>
    );
  }

  /* RUNNING COUNT */

  if (activeLevel?.type === "running-count") {
    return (
      <div className="counting-system container">
        {syncStatus}

        <RunningCountExercise
          key={`${systemId}-${activeLevel.id}`}
          systemId={systemId}
          level={activeLevel}
          earnedStars={getLevelStars(progress, activeLevel.id)}
          onBack={closeExercise}
          onComplete={(result) => handleExerciseResult(activeLevel.id, result)}
        />
      </div>
    );
  }

  /* QUIZ AVANZATI */

  const QuizComponent = QUIZ_COMPONENTS[activeLevel?.type];

  if (QuizComponent) {
    return (
      <div className="counting-system container">
        {syncStatus}

        <QuizComponent
          key={`${systemId}-${activeLevel.id}`}
          systemId={systemId}
          level={activeLevel}
          onBack={closeExercise}
          onComplete={(result) => handleExerciseResult(activeLevel.id, result)}
        />
      </div>
    );
  }

  /* PAGINA DEL CORSO */

  return (
    <div className="counting-system container">
      <section className="counting-system-intro">
        <span className="counting-system-eyebrow">21 — COUNTING ACADEMY</span>

        <h1>{system.name}</h1>

        <p>{theory.subtitle}</p>

        <span
          className={[
            "counting-system-difficulty",
            `difficulty--${system.difficulty}`,
          ].join(" ")}
        >
          {theory.difficulty}
        </span>
      </section>

      <section className="counting-system-progress">
        <ProgressBar
          current={statistics.completedLevels}
          total={statistics.totalLevels}
          label="Completamento del corso"
          showPercentage
          showCount={false}
        />

        {syncStatus}
      </section>

      <nav
        className="counting-system-tabs"
        aria-label={`Sezioni ${system.name}`}
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            disabled={saving || Boolean(writeError)}
            className={[
              "counting-system-tab",
              activeTab === tab.id ? "active" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => changeTab(tab.id)}
          >
            <span aria-hidden="true">{tab.icon}</span>

            {tab.label}
          </button>
        ))}
      </nav>

      <div className="counting-system-content">
        {activeTab === "theory" && (
          <CountingTheory
            systemId={systemId}
            onStart={() => changeTab("path")}
          />
        )}

        {activeTab === "path" && (
          <CoursePath progress={progress} onSelectLevel={openLevel} />
        )}

        {activeTab === "statistics" && (
          <CourseStatistics progress={progress} systemName={system.name} />
        )}
      </div>
    </div>
  );
}
