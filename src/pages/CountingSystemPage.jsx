import { useState } from "react";
import { Link } from "react-router-dom";

import CountingTheory from "../components/CountingTheory";
import ProgressBar from "../components/ProgressBar";
import CardRecognition from "../components/CardRecognition";

import { getCountingSystem } from "../data/countingSystems";

import { getCountingTheory } from "../data/theory";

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

export default function CountingSystemPage({ systemId }) {
  const [activeTab, setActiveTab] = useState("theory");

  const [activeExercise, setActiveExercise] = useState(null);

  const [recognitionCompleted, setRecognitionCompleted] = useState(false);

  const system = getCountingSystem(systemId);
  const theory = getCountingTheory(systemId);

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
    setActiveExercise(null);
    scrollToTop();
  }

  function openRecognition() {
    setActiveExercise("recognition");
    scrollToTop();
  }

  function closeExercise() {
    setActiveExercise(null);
    scrollToTop();
  }

  if (activeExercise === "recognition") {
    return (
      <div className="counting-system container">
        <CardRecognition
          systemId={systemId}
          onBack={closeExercise}
          onComplete={() => setRecognitionCompleted(true)}
        />
      </div>
    );
  }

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
          current={recognitionCompleted ? 1 : 0}
          total={10}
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
          <section className="counting-system-path">
            <h2>Percorso di apprendimento</h2>

            <p>
              Completa gli esercizi e migliora progressivamente la tua
              precisione.
            </p>

            <article
              className={[
                "counting-path-level",
                recognitionCompleted ? "completed" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="counting-path-level-icon">
                {recognitionCompleted ? "✓" : "1"}
              </div>

              <div className="counting-path-level-info">
                <span>Livello 1</span>

                <h3>Riconoscimento delle carte</h3>

                <p>20 carte · Precisione minima 90%</p>
              </div>
            </article>

            <button
              type="button"
              className="btn btn-primary"
              onClick={openRecognition}
            >
              {recognitionCompleted ? "Ripeti livello" : "Inizia livello"}
            </button>

            <article className="counting-path-level locked">
              <div className="counting-path-level-icon">2</div>

              <div className="counting-path-level-info">
                <span>Livello 2</span>

                <h3>Primi passi</h3>

                <p>10 carte · In preparazione</p>
              </div>
            </article>
          </section>
        )}

        {activeTab === "statistics" && (
          <section className="counting-system-empty">
            <span>▥</span>

            <h2>Le tue statistiche</h2>

            <p>Il salvataggio dei risultati sarà disponibile prossimamente.</p>
          </section>
        )}
      </div>
    </div>
  );
}
