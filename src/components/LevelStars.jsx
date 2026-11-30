import { STAR_SPEEDS } from "../data/levels";

import { getTrainingSpeed } from "../data/speeds";

import "../styles/level-stars.css";

export default function LevelStars({ earnedStars = [] }) {
  return (
    <div
      className="level-stars"
      aria-label={`${earnedStars.length} stelle su 3`}
    >
      {STAR_SPEEDS.map((speedId) => {
        const speed = getTrainingSpeed(speedId);

        const earned = earnedStars.includes(speedId);

        return (
          <div
            key={speedId}
            className={[
              "level-star",
              `level-star--${speedId}`,
              earned ? "earned" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            title={`${speed.name}: ${earned ? "Completato" : "Da completare"}`}
          >
            <span aria-hidden="true">{earned ? "★" : "☆"}</span>

            <small>{speed.name}</small>
          </div>
        );
      })}
    </div>
  );
}
