import { TRAINING_SPEED_LIST } from "../data/speeds";

import "../styles/speed-selector.css";

export default function SpeedSelector({
  value = "easy",
  onChange,
  disabled = false,
}) {
  return (
    <div className="speed-selector">
      <h3>Velocità</h3>

      <div
        className="speed-selector-grid"
        role="group"
        aria-label="Velocità di scorrimento"
      >
        {TRAINING_SPEED_LIST.map((speed) => (
          <button
            key={speed.id}
            type="button"
            disabled={disabled}
            aria-pressed={value === speed.id}
            className={[
              "speed-option",
              `speed-option--${speed.id}`,
              value === speed.id ? "active" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onChange(speed.id)}
          >
            <strong>{speed.name}</strong>

            <span>{speed.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
