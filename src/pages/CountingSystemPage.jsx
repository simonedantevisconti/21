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

import { getCountingSystem } from "../data/countingSystems";

import { getCountingTheory } from "../data/theory";

import { getLevel } from "../data/levels";

import {
  createCourseProgress,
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

  const [progress, setProgress] = useState(createCourseProgress);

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

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }

  function changeTab(tabId) {
    setActiveTab(tabId);
    setActiveLevelId(null);
    scrollToTop();
  }

  function openLevel(level) {
    if (!level.available || !isLevelUnlocked(progress, level.id)) {
      return;
    }

    setActiveLevelId(level.id);
    scrollToTop();
  }

  function closeExercise() {
    setActiveLevelId(null);
    setActiveTab("path");
    scrollToTop();
  }

  function handleLevelComplete(levelId) {
    setProgress((previous) => completeLevel(previous, levelId));
  }

  function handleRunningCountResult(levelId, result) {
    if (!result || result.systemId !== systemId) {
      return;
    }

    setProgress((previous) =>
      registerRunningCountResult(previous, levelId, result),
    );
  }

  function handleQuizResult(levelId, result) {
    const level = getLevel(levelId);

    if (
      !level ||
      !result ||
      !QUIZ_COMPONENTS[level.type] ||
      result.type !== level.type ||
      result.systemId !== systemId ||
      result.levelId !== levelId ||
      result.passed !== true ||
      result.total !== level.questionCount ||
      !Number.isInteger(result.correct) ||
      result.correct > result.total ||
      result.correct <
        Math.ceil((level.questionCount * level.minimumAccuracy) / 100) ||
      !Number.isFinite(result.accuracy) ||
      result.accuracy < level.minimumAccuracy
    ) {
      return;
    }

    handleLevelComplete(levelId);
  }

  /* RICONOSCIMENTO */

  if (activeLevel?.type === "recognition") {
    return (
      <div className="counting-system container">
        <CardRecognition
          systemId={systemId}
          cardCount={activeLevel.cardCount}
          onBack={closeExercise}
          onComplete={() => handleLevelComplete(activeLevel.id)}
        />
      </div>
    );
  }

  /* RUNNING COUNT */

  if (activeLevel?.type === "running-count") {
    return (
      <div className="counting-system container">
        <RunningCountExercise
          key={`${systemId}-${activeLevel.id}`}
          systemId={systemId}
          level={activeLevel}
          earnedStars={getLevelStars(progress, activeLevel.id)}
          onBack={closeExercise}
          onComplete={(result) =>
            handleRunningCountResult(activeLevel.id, result)
          }
        />
      </div>
    );
  }

  /* QUIZ AVANZATI */

  const QuizComponent = QUIZ_COMPONENTS[activeLevel?.type];

  if (QuizComponent) {
    return (
      <div className="counting-system container">
        <QuizComponent
          key={`${systemId}-${activeLevel.id}`}
          systemId={systemId}
          level={activeLevel}
          onBack={closeExercise}
          onComplete={(result) => handleQuizResult(activeLevel.id, result)}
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
