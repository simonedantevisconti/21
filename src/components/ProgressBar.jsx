import "../styles/progress-bar.css";

export default function ProgressBar({
  current = 0,
  total = 100,
  label = "Avanzamento",
  showPercentage = false,
  showCount = true,
  color = "gradient",
}) {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 1;

  const safeCurrent = Number.isFinite(current)
    ? Math.max(0, Math.min(current, safeTotal))
    : 0;

  const percentage = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <div className="progress-bar">
      <div className="progress-bar-header">
        <span>{label}</span>

        <div className="progress-bar-values">
          {showCount && (
            <span>
              {safeCurrent} / {safeTotal}
            </span>
          )}

          {showPercentage && <strong>{percentage}%</strong>}
        </div>
      </div>

      <div
        className="progress-bar-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={safeCurrent}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
      >
        <div
          className={`progress-bar-fill progress-bar-fill--${color}`}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}
