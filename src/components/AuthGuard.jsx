import { Fragment } from "react";

import useAuth from "../hooks/useAuth";
import LoginPage from "../pages/LoginPage";

export default function AuthGuard({ children }) {
  const { user, loading, isAuthorized } = useAuth();

  if (loading) {
    return (
      <main
        className="auth-loading"
        role="status"
        aria-label="Caricamento sessione"
      >
        <img src="/logo.png" alt="21" className="auth-loading-logo" />

        <div className="auth-spinner" />

        <p>Caricamento...</p>
      </main>
    );
  }

  if (!isAuthorized) {
    return <LoginPage />;
  }

  return <Fragment key={user.uid}>{children}</Fragment>;
}
