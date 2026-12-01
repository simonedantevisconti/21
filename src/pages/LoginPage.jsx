import { useState } from "react";

import useAuth from "../hooks/useAuth";

import "../styles/login.css";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.27 5.48-4.81 7.18l7.73 6C44.38 38.02 46.98 31.86 46.98 24.55z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59a14.41 14.41 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.5 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function EyeIcon({ visible }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />

      {visible && <path d="m3 3 18 18" />}
    </svg>
  );
}

function PasswordField({ id, label, value, onChange, autoComplete, disabled }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="login-field">
      <label htmlFor={id}>{label}</label>

      <div className="login-password-wrapper">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="••••••••"
          autoComplete={autoComplete}
          disabled={disabled}
          required
        />

        <button
          type="button"
          className="login-password-toggle"
          onClick={() => setVisible((previous) => !previous)}
          aria-label={visible ? "Nascondi password" : "Mostra password"}
        >
          <EyeIcon visible={visible} />
        </button>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const {
    user,
    busy,
    error,
    message,
    clearFeedback,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
    resendVerification,
    checkEmailVerification,
    logout,
  } = useAuth();

  const [mode, setMode] = useState("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [formError, setFormError] = useState("");

  const isRegister = mode === "register";
  const isReset = mode === "reset";

  function changeMode(nextMode) {
    setMode(nextMode);
    setPassword("");
    setConfirmPassword("");
    setFormError("");
    clearFeedback();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setFormError("");
    clearFeedback();

    if (busy) return;

    if (isReset) {
      await resetPassword(email);
      return;
    }

    if (isRegister) {
      if (name.trim().length < 2) {
        setFormError("Inserisci un nome di almeno 2 caratteri.");
        return;
      }

      if (password.length < 8) {
        setFormError("La password deve contenere almeno 8 caratteri.");
        return;
      }

      if (password !== confirmPassword) {
        setFormError("Le password non coincidono.");
        return;
      }

      await registerWithEmail(name, email, password);
      return;
    }

    await loginWithEmail(email, password);
  }

  function renderFeedback() {
    return (
      <>
        {(formError || error) && (
          <p className="login-error" role="alert">
            {formError || error}
          </p>
        )}

        {message && (
          <p className="login-message" role="status">
            {message}
          </p>
        )}
      </>
    );
  }

  return (
    <main className="login-page">
      <div className="login-wrapper">
        <div className="login-brand">
          <img
            src="/logo.png"
            alt="21 Blackjack Trainer"
            className="login-logo"
          />

          <span className="login-eyebrow">BLACKJACK TRAINER</span>
        </div>

        <section className="login-card">
          {user ? (
            <>
              <div className="login-verification-icon">✉</div>

              <h1>Verifica la tua email</h1>

              <p className="login-description">
                Apri il link di verifica ricevuto nella tua casella email per
                accedere all'accademia.
              </p>

              <div className="login-email-box">{user.email}</div>

              {renderFeedback()}

              <button
                type="button"
                className="btn btn-primary login-submit"
                onClick={checkEmailVerification}
                disabled={busy}
              >
                Ho verificato la mia email
              </button>

              <button
                type="button"
                className="btn btn-secondary login-submit"
                onClick={resendVerification}
                disabled={busy}
              >
                Invia nuovamente
              </button>

              <button
                type="button"
                className="login-text-button"
                onClick={async () => {
                  const success = await logout();

                  if (success) {
                    changeMode("login");
                  }
                }}
                disabled={busy}
              >
                Torna al login
              </button>
            </>
          ) : (
            <>
              <h1>
                {isRegister
                  ? "Crea account"
                  : isReset
                    ? "Recupera password"
                    : "Bentornato"}
              </h1>

              <p className="login-description">
                {isRegister
                  ? "Inizia il tuo percorso nella Counting Academy."
                  : isReset
                    ? "Inserisci la tua email per recuperare la password."
                    : "Accedi e continua il tuo percorso."}
              </p>

              <form className="login-form" onSubmit={handleSubmit}>
                {isRegister && (
                  <div className="login-field">
                    <label htmlFor="login-name">Nome</label>

                    <input
                      id="login-name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Il tuo nome"
                      autoComplete="name"
                      maxLength={50}
                      disabled={busy}
                      required
                    />
                  </div>
                )}

                <div className="login-field">
                  <label htmlFor="login-email">Email</label>

                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nome@email.it"
                    autoComplete="email"
                    disabled={busy}
                    required
                  />
                </div>

                {!isReset && (
                  <PasswordField
                    id="login-password"
                    label="Password"
                    value={password}
                    onChange={setPassword}
                    autoComplete={
                      isRegister ? "new-password" : "current-password"
                    }
                    disabled={busy}
                  />
                )}

                {isRegister && (
                  <>
                    <PasswordField
                      id="login-confirm-password"
                      label="Conferma password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      autoComplete="new-password"
                      disabled={busy}
                    />

                    <span className="login-hint">
                      Utilizza almeno 8 caratteri.
                    </span>
                  </>
                )}

                {!isRegister && !isReset && (
                  <button
                    type="button"
                    className="login-forgot-password"
                    onClick={() => changeMode("reset")}
                    disabled={busy}
                  >
                    Password dimenticata?
                  </button>
                )}

                {renderFeedback()}

                <button
                  type="submit"
                  className="btn btn-primary login-submit"
                  disabled={busy}
                >
                  {busy
                    ? "Attendi..."
                    : isRegister
                      ? "Registrati"
                      : isReset
                        ? "Invia email di recupero"
                        : "Accedi"}
                </button>
              </form>

              {!isReset && (
                <>
                  <div className="login-divider">
                    <span>oppure</span>
                  </div>

                  <button
                    type="button"
                    className="login-google-button"
                    onClick={loginWithGoogle}
                    disabled={busy}
                  >
                    <GoogleIcon />
                    Continua con Google
                  </button>
                </>
              )}

              <div className="login-switch">
                {isRegister
                  ? "Hai già un account?"
                  : isReset
                    ? ""
                    : "Non hai ancora un account?"}

                <button
                  type="button"
                  className="login-text-button"
                  onClick={() =>
                    changeMode(isRegister || isReset ? "login" : "register")
                  }
                  disabled={busy}
                >
                  {isRegister
                    ? "Accedi"
                    : isReset
                      ? "Torna al login"
                      : "Registrati"}
                </button>
              </div>
            </>
          )}
        </section>

        <footer className="login-footer">21 — Counting Academy</footer>
      </div>
    </main>
  );
}
