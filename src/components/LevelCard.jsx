import LevelStars from "./LevelStars";

import { getLevelStatus, getLevelStars } from "../utils/courseProgress";

import "../styles/level-card.css";

const STATUS_LABELS = {
  completed: "Completato",
  available: "Disponibile",
  locked: "Bloccato",
  "coming-soon": "In preparazione",
};

export default function LevelCard({ level, progress, onSelect }) {
  const status = getLevelStatus(level, progress);

  const stars = getLevelStars(progress, level.id);

  const canPlay =
    level.available && (status === "available" || status === "completed");

  function getIcon() {
    if (status === "completed") {
      return "✓";
    }

    if (status === "locked") {
      return "🔒";
    }

    if (status === "coming-soon") {
      return "…";
    }

    return level.id;
  }

  return (
    <article className={`level-card level-card--${status}`}>
      <div className="level-card-marker">{getIcon()}</div>

      <div className="level-card-content">
        <div className="level-card-top">
          <span>Livello {level.id}</span>

          <small>{STATUS_LABELS[status]}</small>
        </div>

        <h3>{level.title}</h3>

        <p>{level.description}</p>

        {level.stars && <LevelStars earnedStars={stars} />}

        {canPlay && (
          <button
            type="button"
            className={[
              "btn",
              status === "completed" ? "btn-secondary" : "btn-primary",
              "level-card-button",
            ].join(" ")}
            onClick={() => onSelect(level)}
          >
            {status === "completed" ? "Ripeti livello" : "Inizia livello"}
          </button>
        )}

        {status === "coming-soon" && (
          <p className="level-card-note">Esercizio non ancora disponibile.</p>
        )}

        {status === "locked" && (
          <p className="level-card-note">Completa il livello precedente.</p>
        )}
      </div>
    </article>
  );
}
