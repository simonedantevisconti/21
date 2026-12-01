import "../styles/progress-sync.css";

export default function ProgressSyncStatus({
  saving,
  fromCache,
  error,
  onRetry,
}) {
  if (error) {
    return (
      <div className="progress-sync progress-sync--error" role="alert">
        <span>●</span>

        <span>{error}</span>

        <button type="button" onClick={onRetry} disabled={saving}>
          Riprova
        </button>
      </div>
    );
  }

  if (saving) {
    return (
      <div className="progress-sync progress-sync--saving" role="status">
        <span className="progress-sync-spinner" />
        Salvataggio in corso...
      </div>
    );
  }

  if (fromCache) {
    return (
      <div className="progress-sync progress-sync--offline" role="status">
        <span>●</span>
        Connessione in attesa
      </div>
    );
  }

  return (
    <div className="progress-sync progress-sync--success" role="status">
      <span>✓</span>
      Progressi sincronizzati
    </div>
  );
}
