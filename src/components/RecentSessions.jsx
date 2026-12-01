import useRecentSessions from "../hooks/useRecentSessions";

import "../styles/recent-sessions.css";

const SYSTEM_NAMES = {
  "hi-lo": "Hi-Lo",
  "hi-opt-1": "Hi-Opt I",
  "hi-opt-2": "Hi-Opt II",
  "zen-count": "Zen Count",
};

function formatDuration(duration) {
  if (!Number.isFinite(duration)) {
    return "—";
  }

  const seconds = Math.round(duration / 1000);

  const minutes = Math.floor(seconds / 60);

  const remainingSeconds = seconds % 60;

  return minutes > 0
    ? `${minutes}m ${remainingSeconds}s`
    : `${remainingSeconds}s`;
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RecentSessions() {
  const { sessions, loading, error } = useRecentSessions(20);

  if (loading) {
    return <p role="status">Caricamento allenamenti...</p>;
  }

  if (error) {
    return <p className="recent-sessions-error">{error}</p>;
  }

  if (sessions.length === 0) {
    return (
      <div className="homepage-empty-state">
        <span className="homepage-empty-icon">♠</span>

        <h3>Nessun allenamento</h3>

        <p>Qui troverai lo storico dei tuoi allenamenti.</p>
      </div>
    );
  }

  return (
    <div className="recent-sessions">
      {sessions.map((session) => (
        <article key={session.id} className="recent-session">
          <div className="recent-session-header">
            <div className="recent-session-info">
              <h3>{session.levelTitle}</h3>

              <p>
                {SYSTEM_NAMES[session.systemId]}
                {" · "}
                {session.mode === "free"
                  ? "Allenamento libero"
                  : `Livello ${session.levelId}`}
                {session.speedId && ` · ${session.speedId}`}
              </p>
            </div>

            <strong
              className={[
                "recent-session-accuracy",
                session.passed ? "passed" : "failed",
              ].join(" ")}
            >
              {session.accuracy}%
            </strong>
          </div>

          <div className="recent-session-details">
            <span
              className={
                session.passed
                  ? "recent-session-passed"
                  : "recent-session-failed"
              }
            >
              {session.passed ? "✓ Superato" : "✕ Non superato"}
            </span>

            <span>
              {session.correct}/{session.total}
              {" corrette"}
            </span>

            <span>{formatDuration(session.duration)}</span>
          </div>

          <div className="recent-session-date">
            {formatDate(session.completedAt)}
          </div>
        </article>
      ))}
    </div>
  );
}
