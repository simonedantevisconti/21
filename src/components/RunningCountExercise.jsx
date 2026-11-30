import { useState } from "react";

import useTraining from "../hooks/useTraining";

import PlayingCard from "./PlayingCard";
import ProgressBar from "./ProgressBar";
import NumericKeypad from "./NumericKeypad";
import SpeedSelector from "./SpeedSelector";
import LevelStars from "./LevelStars";

import { getCountingSystem } from "../data/countingSystems";
import { getTrainingSpeed } from "../data/speeds";
import { formatCount } from "../utils/counting";

import "../styles/running-count-exercise.css";

export default function RunningCountExercise({
  systemId,
  level,
  earnedStars = [],
  onBack,
  onComplete,
}) {
  const training = useTraining();

  const [speedId, setSpeedId] = useState("easy");
  const [answer, setAnswer] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  const system = getCountingSystem(systemId);

  function handleStart() {
    setAnswer("");
    setShowHistory(false);

    training.startTraining({
      systemId,
      speedId,
      cardCount: level.cardCount,
      deckCount: level.deckCount,
    });
  }

  function handleReset() {
    setAnswer("");
    setShowHistory(false);
    training.resetTraining();
  }

  function handleBack() {
    if (
      ["countdown", "playing", "paused", "answering"].includes(training.status)
    ) {
      const confirmed = window.confirm(
        "Vuoi abbandonare l'allenamento? Il risultato non verrà registrato.",
      );

      if (!confirmed) return;
    }

    training.resetTraining();
    onBack();
  }

  function handleSubmit(value) {
    if (training.status !== "answering") return;

    training.submitAnswer(value);
  }

  function handleFinish(action) {
    if (training.result) {
      onComplete?.(training.result);
    }

    action();
  }

  const result = training.result;

  const resultSpeed = result ? getTrainingSpeed(result.speedId) : null;

  const earnsStar = result?.isCorrect && result.speedId !== "manual";

  const unlocksNextLevel = result?.isCorrect && result.speedId === "easy";

  const displayedStars = earnsStar
    ? [...new Set([...earnedStars, result.speedId])]
    : earnedStars;

  return (
    <div className="running-exercise">
      <header className="running-exercise-header">
        <span>
          {system.name} — LIVELLO {level.id}
        </span>

        <h1>{level.title}</h1>
      </header>

      {/* Configuration */}

      {training.status === "idle" && (
        <section className="running-panel">
          <div className="running-card-area">
            <PlayingCard faceDown size="large" />
          </div>

          <p className="running-centered">{level.description}</p>

          <div className="running-info-grid">
            <article>
              <strong>{level.cardCount}</strong>
              <span>Carte</span>
            </article>

            <article>
              <strong>{level.deckCount}</strong>
              <span>Mazzi</span>
            </article>
          </div>

          <div className="running-stars">
            <h3>Stelle ottenute</h3>

            <LevelStars earnedStars={earnedStars} />
          </div>

          <SpeedSelector value={speedId} onChange={setSpeedId} />

          <div className="running-instructions">
            <h3>Obiettivo</h3>

            <p>
              Parti da zero e mantieni il conteggio a mente durante tutta la
              sequenza. Al termine inserisci il Running Count.
            </p>

            <p>La risposta deve essere esatta per ottenere la stella.</p>

            <p>Supera Easy per sbloccare il livello successivo.</p>

            {speedId === "manual" && (
              <p className="running-warning">
                La modalità manuale non assegna stelle e non sblocca nuovi
                livelli.
              </p>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStart}
          >
            Inizia allenamento
          </button>

          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Torna al percorso
          </button>
        </section>
      )}

      {/* Countdown */}

      {training.status === "countdown" && (
        <section className="running-panel running-countdown">
          <PlayingCard faceDown size="large" />

          <h2>Preparati</h2>

          <strong>{training.countdown}</strong>

          <p>Il conteggio parte da zero.</p>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleBack}
          >
            Annulla
          </button>
        </section>
      )}

      {/* Active training */}

      {(training.isPlaying || training.isPaused) && (
        <section className="running-panel">
          <ProgressBar
            current={training.cardsSeen}
            total={training.totalCards}
            label="Carte visualizzate"
            showPercentage
          />

          <div className="running-speed-label">
            {getTrainingSpeed(training.config.speedId).name}
          </div>

          <div className="running-card-area">
            <PlayingCard
              key={training.currentIndex}
              card={training.currentCard}
              faceDown={training.isPaused}
              size="xl"
              animated
            />
          </div>

          <p className="running-message">
            {training.isPaused
              ? "Allenamento in pausa"
              : "Mantieni il conteggio a mente"}
          </p>

          {training.config.speedId === "manual" && training.isPlaying && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={training.nextCard}
            >
              {training.cardsSeen === training.totalCards
                ? "Inserisci risposta"
                : "Prossima carta"}
            </button>
          )}

          {training.config.speedId === "manual" && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={
                training.isPaused
                  ? training.resumeTraining
                  : training.pauseTraining
              }
            >
              {training.isPaused ? "Riprendi" : "Pausa"}
            </button>
          )}

          <button
            type="button"
            className="running-abandon"
            onClick={handleBack}
          >
            Abbandona allenamento
          </button>
        </section>
      )}

      {/* Answer */}

      {training.status === "answering" && (
        <section className="running-panel">
          <ProgressBar
            current={training.totalCards}
            total={training.totalCards}
            label="Carte visualizzate"
            showPercentage
          />

          <div className="running-card-area">
            <PlayingCard faceDown size="medium" />
          </div>

          <h2 className="running-centered">Qual è il Running Count?</h2>

          <NumericKeypad
            value={answer}
            onChange={setAnswer}
            onConfirm={handleSubmit}
          />

          <button
            type="button"
            className="running-abandon"
            onClick={handleBack}
          >
            Abbandona allenamento
          </button>
        </section>
      )}

      {/* Results */}

      {training.isFinished && result && (
        <section className="running-panel">
          <div
            className={`running-result ${
              result.isCorrect ? "correct" : "incorrect"
            }`}
          >
            <div className="running-result-icon">
              {result.isCorrect ? (earnsStar ? "★" : "✓") : "✕"}
            </div>

            <h2>
              {result.isCorrect ? "Risposta corretta!" : "Risposta errata"}
            </h2>

            <p>
              {result.isCorrect
                ? "Hai mantenuto correttamente il conteggio."
                : "Continua ad allenarti per migliorare."}
            </p>
          </div>

          {earnsStar && (
            <div className="running-reward">
              <h3>
                {earnedStars.includes(result.speedId)
                  ? "Stella confermata"
                  : "Stella ottenuta!"}
              </h3>

              <LevelStars earnedStars={displayedStars} />

              <p>{resultSpeed.name} completato.</p>

              {unlocksNextLevel && <p>Requisito di sblocco soddisfatto.</p>}
            </div>
          )}

          <div className="running-info-grid">
            <article>
              <strong>{formatCount(result.userAnswer)}</strong>
              <span>La tua risposta</span>
            </article>

            <article>
              <strong>{formatCount(result.correctAnswer)}</strong>
              <span>Conteggio corretto</span>
            </article>

            <article>
              <strong>{result.cardCount}</strong>
              <span>Carte</span>
            </article>

            <article>
              <strong>{Math.round(result.duration / 1000)}s</strong>
              <span>Durata</span>
            </article>

            <article>
              <strong>{resultSpeed.name}</strong>
              <span>Velocità</span>
            </article>

            <article>
              <strong>{result.difference}</strong>
              <span>Errore di conteggio</span>
            </article>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowHistory((prev) => !prev)}
          >
            {showHistory ? "Nascondi correzione" : "Mostra correzione"}
          </button>

          {showHistory && (
            <div className="running-history">
              {result.history.map((entry) => (
                <article className="running-history-item" key={entry.position}>
                  <span className="running-history-position">
                    {entry.position}
                  </span>

                  <PlayingCard card={entry.card} size="small" />

                  <div className="running-history-info">
                    <span>{entry.card.name}</span>

                    <strong
                      className={
                        entry.value > 0
                          ? "positive"
                          : entry.value < 0
                            ? "negative"
                            : "neutral"
                      }
                    >
                      {formatCount(entry.value)}
                    </strong>
                  </div>

                  <div className="running-history-total">
                    <span>Totale</span>

                    <strong>{formatCount(entry.runningCount)}</strong>
                  </div>
                </article>
              ))}
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleFinish(handleStart)}
          >
            Allenati ancora
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleFinish(handleReset)}
          >
            Cambia velocità
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleFinish(onBack)}
          >
            Torna al percorso
          </button>
        </section>
      )}
    </div>
  );
}
