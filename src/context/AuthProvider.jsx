import { useEffect, useState } from "react";

import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  reload,
  getIdToken,
  signOut,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";

import { auth, googleProvider } from "../firebase/config";
import { AuthContext } from "./authContext";

auth.languageCode = "it";

function getAuthError(error) {
  switch (error.code) {
    case "auth/invalid-email":
      return "Inserisci un indirizzo email valido.";

    case "auth/email-already-in-use":
      return "Esiste già un account con questa email. Prova ad accedere.";

    case "auth/weak-password":
      return "La password non rispetta i requisiti di sicurezza.";

    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email o password non corrette.";

    case "auth/user-disabled":
      return "Questo account è stato disabilitato.";

    case "auth/too-many-requests":
      return "Troppi tentativi. Riprova più tardi.";

    case "auth/popup-closed-by-user":
      return "Accesso Google annullato.";

    case "auth/popup-blocked":
      return "Consenti i popup del browser e riprova.";

    case "auth/unauthorized-domain":
      return "Questo dominio non è autorizzato.";

    case "auth/network-request-failed":
      return "Errore di connessione. Riprova.";

    case "auth/operation-not-allowed":
      return "Questo metodo di accesso non è abilitato.";

    case "auth/account-exists-with-different-credential":
      return "Accedi utilizzando il metodo associato al tuo account.";

    default:
      return "Si è verificato un errore. Riprova.";
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setEmailVerified(Boolean(currentUser?.emailVerified));
        setLoading(false);
      },
      (authError) => {
        setError(getAuthError(authError));
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  const isAuthorized = Boolean(user && emailVerified);

  function clearFeedback() {
    setError("");
    setMessage("");
  }

  async function executeAuthAction(action) {
    setBusy(true);
    clearFeedback();

    try {
      await action();
      return true;
    } catch (authError) {
      setError(getAuthError(authError));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function loginWithGoogle() {
    return executeAuthAction(async () => {
      await setPersistence(auth, browserLocalPersistence);

      await signInWithPopup(auth, googleProvider);
    });
  }

  async function loginWithEmail(email, password) {
    return executeAuthAction(async () => {
      await setPersistence(auth, browserLocalPersistence);

      await signInWithEmailAndPassword(auth, email.trim(), password);
    });
  }

  async function registerWithEmail(name, email, password) {
    return executeAuthAction(async () => {
      await setPersistence(auth, browserLocalPersistence);

      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      await updateProfile(credential.user, {
        displayName: name.trim(),
      });

      await sendEmailVerification(credential.user);

      setMessage("Account creato! Controlla la tua casella email.");
    });
  }

  async function resetPassword(email) {
    return executeAuthAction(async () => {
      await sendPasswordResetEmail(auth, email.trim());

      setMessage(
        "Se l'indirizzo è associato a un account, riceverai un'email per reimpostare la password.",
      );
    });
  }

  async function resendVerification() {
    return executeAuthAction(async () => {
      if (!auth.currentUser) {
        throw new Error("Utente non autenticato.");
      }

      await sendEmailVerification(auth.currentUser);

      setMessage("Email di verifica inviata.");
    });
  }

  async function checkEmailVerification() {
    return executeAuthAction(async () => {
      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error("Utente non autenticato.");
      }

      await reload(currentUser);

      await getIdToken(currentUser, true);

      setUser(currentUser);
      setEmailVerified(currentUser.emailVerified);

      if (!currentUser.emailVerified) {
        setMessage("L'indirizzo email non risulta ancora verificato.");
      }
    });
  }

  async function logout() {
    return executeAuthAction(async () => {
      await signOut(auth);
    });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        busy,
        error,
        message,
        emailVerified,
        isAuthorized,
        clearFeedback,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        resendVerification,
        checkEmailVerification,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
