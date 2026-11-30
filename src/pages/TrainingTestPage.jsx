import { useState } from "react";

import useTraining from "../hooks/useTraining";

import PlayingCard from "../components/PlayingCard";
import ProgressBar from "../components/ProgressBar";
import NumericKeypad from "../components/NumericKeypad";
import SpeedSelector from "../components/SpeedSelector";

import { COUNTING_SYSTEM_LIST } from "../data/countingSystems";

import { formatCount } from "../utils/counting";

import "../styles/training-test.css";

export default function TrainingTestPage() {
  const [systemId, setSystemId] = useState("hi-lo");

  const [speedId, setSpeedId] = useState("easy");

  const [cardCount, setCardCount] = useState(10);

  const [answer, setAnswer] = useState("");

  const [showHistory, setShowHistory] = useState(false);

  const training = useTraining();

  function handleStart() {
    setAnswer("");
    setShowHistory(false);

    training.startTraining({
      systemId,
      speedId,
      cardCount,
      deckCount: Math.ceil(cardCount / 52),
    });
  }

  function handleReset() {
    setAnswer("");
    setShowHistory(false);
    training.resetTraining();
  }

  return (
    <div className="training-test container">
      <h1>Test allenamento</h1>

      {training.status === "idle" && (
        <section className="training-panel">
          <div className="training-field">
            <label htmlFor="training-system">Sistema di conteggio</label>

            <select
              id="training-system"
              value={systemId}
              onChange={(event) => setSystemId(event.target.value)}
            >
              {COUNTING_SYSTEM_LIST.map((system) => (
                <option key={system.id} value={system.id}>
                  {system.name}
                </option>
              ))}
            </select>
          </div>

          <div className="training-field">
            <label htmlFor="training-card-count">Numero di carte</label>

            <select
              id="training-card-count"
              value={cardCount}
              onChange={(event) => setCardCount(Number(event.target.value))}
            >
              {[10, 20, 30, 40, 50].map((amount) => (
                <option key={amount} value={amount}>
                  {amount} carte
                </option>
              ))}
            </select>
          </div>

          <SpeedSelector value={speedId} onChange={setSpeedId} />

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStart}
          >
            Inizia allenamento
          </button>
        </section>
      )}

      {training.status === "countdown" && (
        <section className="training-panel training-countdown">
          <PlayingCard faceDown size="large" />

          <h2>Preparati</h2>

          <strong>{training.countdown}</strong>

          <p>L'allenamento sta per iniziare.</p>
        </section>
      )}

      {(training.status === "playing" || training.status === "paused") && (
        <section className="training-panel">
          <ProgressBar
            current={training.cardsSeen}
            total={training.totalCards}
            label="Carte visualizzate"
            showPercentage
          />

          <div className="training-card-area">
            <PlayingCard
              key={training.currentIndex}
              card={training.currentCard}
              faceDown={training.isPaused}
              size="xl"
              animated
            />
          </div>

          {training.isPaused ? (
            <p className="training-message">Allenamento in pausa</p>
          ) : (
            <p className="training-message">Mantieni il conteggio a mente</p>
          )}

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

          <button
            type="button"
            className="btn btn-danger"
            onClick={handleReset}
          >
            Abbandona
          </button>
        </section>
      )}

      {training.status === "answering" && (
        <section className="training-panel">
          <div className="training-card-area">
            <PlayingCard faceDown size="medium" />
          </div>

          <h2 className="training-centered">Qual è il conteggio finale?</h2>

          <p className="training-message">
            Hai visualizzato {training.totalCards} carte.
          </p>

          <NumericKeypad
            value={answer}
            onChange={setAnswer}
            onConfirm={training.submitAnswer}
          />
        </section>
      )}

      {training.status === "finished" && (
        <section className="training-panel">
          <div
            className={`training-result ${
              training.result.isCorrect ? "correct" : "incorrect"
            }`}
          >
            <span className="training-result-icon">
              {training.result.isCorrect ? "✓" : "✕"}
            </span>

            <h2>
              {training.result.isCorrect
                ? "Risposta corretta!"
                : "Risposta errata"}
            </h2>
          </div>

          <div className="training-result-grid">
            <article>
              <span>La tua risposta</span>

              <strong>{formatCount(training.result.userAnswer)}</strong>
            </article>

            <article>
              <span>Conteggio corretto</span>

              <strong>{formatCount(training.result.correctAnswer)}</strong>
            </article>

            <article>
              <span>Carte visualizzate</span>

              <strong>{training.result.cardCount}</strong>
            </article>

            <article>
              <span>Tempo totale</span>

              <strong>{Math.round(training.result.duration / 1000)}s</strong>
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
            <div className="training-history">
              {training.result.history.map((entry) => (
                <article className="training-history-item" key={entry.position}>
                  <span className="training-history-position">
                    {entry.position}
                  </span>

                  <PlayingCard card={entry.card} size="small" />

                  <div className="training-history-info">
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

                  <div className="training-history-total">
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
            onClick={handleStart}
          >
            Allenati ancora
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
          >
            Cambia configurazione
          </button>
        </section>
      )}
    </div>
  );
}
