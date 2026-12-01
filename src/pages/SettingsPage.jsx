import useAuth from "../hooks/useAuth";

import "../styles/settings.css";

export default function SettingsPage() {
  const { user, logout, busy, error } = useAuth();

  const initial = user?.displayName?.charAt(0).toUpperCase() || "U";

  const providers =
    user?.providerData
      ?.map((provider) => {
        switch (provider.providerId) {
          case "google.com":
            return "Google";

          case "password":
            return "Email e password";

          default:
            return provider.providerId;
        }
      })
      .join(", ") || "Firebase";

  return (
    <div className="settings-page container">
      <header className="settings-intro">
        <span className="settings-eyebrow">21 — ACCOUNT</span>

        <h1>Impostazioni</h1>

        <p>Gestisci il tuo account personale.</p>
      </header>

      <section className="settings-card">
        <h2>Profilo personale</h2>

        <div className="settings-profile">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt="Foto profilo"
              className="settings-avatar"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="settings-avatar settings-avatar-fallback">
              {initial}
            </div>
          )}

          <div className="settings-profile-details">
            <h3>{user?.displayName || "Utente"}</h3>

            <p>{user?.email}</p>

            <span className="settings-account-status">Email verificata</span>
          </div>
        </div>

        <div className="settings-info-row">
          <span>Metodo associato</span>
          <strong>{providers}</strong>
        </div>

        <div className="settings-info-row">
          <span>Sessione</span>
          <strong>Persistente</strong>
        </div>
      </section>

      <section className="settings-card">
        <h2>Preferenze</h2>

        <p>Le impostazioni di allenamento saranno disponibili prossimamente.</p>

        <span className="settings-coming-soon">In preparazione</span>
      </section>

      <section className="settings-card">
        <h2>Sessione</h2>

        <p>Disconnetti il tuo account da questo dispositivo.</p>

        <button
          type="button"
          className="btn btn-danger settings-logout"
          onClick={logout}
          disabled={busy}
        >
          {busy ? "Disconnessione..." : "Esci dall'account"}
        </button>

        {error && (
          <p className="settings-error" role="alert">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
