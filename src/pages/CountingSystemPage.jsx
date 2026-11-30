import { useState } from "react";
import { Link } from "react-router-dom";

import CountingTheory from "../components/CountingTheory";
import ProgressBar from "../components/ProgressBar";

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

  function changeTab(tabId) {
    setActiveTab(tabId);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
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
          current={0}
          total={100}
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
          <section className="counting-system-empty">
            <span>♠</span>

            <h2>Percorso di apprendimento</h2>

            <p>I livelli di {system.name} saranno disponibili prossimamente.</p>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => changeTab("theory")}
            >
              Ripassa la teoria
            </button>
          </section>
        )}

        {activeTab === "statistics" && (
          <section className="counting-system-empty">
            <span>▥</span>

            <h2>Le tue statistiche</h2>

            <p>Non sono ancora presenti risultati per {system.name}.</p>
          </section>
        )}
      </div>
    </div>
  );
}
