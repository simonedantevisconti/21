import { useState } from "react";

import useRecognition from "../hooks/useRecognition";

import PlayingCard from "./PlayingCard";
import ProgressBar from "./ProgressBar";

import { getCountingSystem } from "../data/countingSystems";

import { formatCount } from "../utils/counting";

import "../styles/card-recognition.css";

export default function CardRecognition({
  systemId,
  onBack,
  onComplete,
  cardCount = 20,
}) {
  const recognition = useRecognition();

  const [showHistory, setShowHistory] = useState(false);

  const system = getCountingSystem(systemId);

  const availableValues = [...new Set(Object.values(system.values))].sort(
    (a, b) => a - b,
  );

  const hasAnswered = recognition.selectedAnswer !== null;

  function handleStart() {
    setShowHistory(false);

    recognition.startRecognition(systemId, cardCount);
  }

  function handleContinue() {
    const isLastCard = recognition.currentIndex === recognition.totalCards - 1;

    const willPass = recognition.correctAnswers / recognition.totalCards >= 0.9;

    recognition.nextCard();

    if (isLastCard && willPass) {
      onComplete?.();
    }
  }

  function getAnswerClass(value) {
    if (!hasAnswered) {
      return "recognition-answer";
    }

    if (value === recognition.correctValue) {
      return "recognition-answer correct";
    }

    if (value === recognition.selectedAnswer) {
      return "recognition-answer incorrect";
    }

    return "recognition-answer muted";
  }

  return (
    <div className="card-recognition">
      {recognition.status === "idle" && (
        <section className="recognition-panel">
          <div className="recognition-intro">
            <PlayingCard faceDown size="large" />

            <span className="recognition-eyebrow">
              {system.name} — LIVELLO 1
            </span>

            <h2>Riconoscimento delle carte</h2>

            <p>Impara ad associare ogni carta al suo valore di conteggio.</p>
          </div>

          <div className="recognition-info-grid">
            <article>
              <strong>{cardCount}</strong>

              <span>Carte</span>
            </article>

            <article>
              <strong>90%</strong>

              <span>Precisione minima</span>
            </article>

            <article>
              <strong>∞</strong>

              <span>Tempo disponibile</span>
            </article>
          </div>

          <div className="recognition-instructions">
            <h3>Come funziona</h3>

            <p>
              Seleziona il valore corretto per ogni carta visualizzata. Dopo
              ogni risposta potrai consultare la correzione.
            </p>

            <p>
              Per superare il livello dovrai raggiungere almeno il 90% di
              risposte corrette.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStart}
          >
            Inizia esercizio
          </button>

          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Torna al percorso
          </button>
        </section>
      )}

      {recognition.status === "playing" && (
        <section className="recognition-panel">
          <div className="recognition-top">
            <span>{system.name}</span>

            <strong>{recognition.correctAnswers} corrette</strong>
          </div>

          <ProgressBar
            current={recognition.answeredCards}
            total={recognition.totalCards}
            label="Risposte"
            showPercentage
          />

          <h2 className="recognition-question">Quanto vale questa carta?</h2>

          <p className="recognition-position">
            Carta {recognition.currentIndex + 1} di {recognition.totalCards}
          </p>

          <div className="recognition-card-area">
            <PlayingCard
              key={recognition.currentIndex}
              card={recognition.currentCard}
              size="xl"
              animated
            />
          </div>

          <div
            className="recognition-answers"
            style={{
              gridTemplateColumns: `repeat(
                ${availableValues.length},
                minmax(0, 1fr)
              )`,
            }}
          >
            {availableValues.map((value) => (
              <button
                key={value}
                type="button"
                className={getAnswerClass(value)}
                disabled={hasAnswered}
                onClick={() => recognition.submitAnswer(value)}
              >
                {formatCount(value)}
              </button>
            ))}
          </div>

          {hasAnswered && (
            <>
              <div
                className={`recognition-feedback ${
                  recognition.selectedAnswer === recognition.correctValue
                    ? "correct"
                    : "incorrect"
                }`}
                aria-live="polite"
              >
                <strong>
                  {recognition.selectedAnswer === recognition.correctValue
                    ? "Risposta corretta!"
                    : "Risposta errata"}
                </strong>

                <p>
                  {recognition.currentCard.name} vale{" "}
                  {formatCount(recognition.correctValue)}.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleContinue}
              >
                {recognition.currentIndex === recognition.totalCards - 1
                  ? "Vedi risultato"
                  : "Continua"}
              </button>
            </>
          )}

          <button
            type="button"
            className="recognition-abandon"
            onClick={onBack}
          >
            Abbandona esercizio
          </button>
        </section>
      )}

      {recognition.status === "finished" && (
        <section className="recognition-panel">
          <div
            className={`recognition-result ${
              recognition.result.passed ? "passed" : "failed"
            }`}
          >
            <span className="recognition-result-icon">
              {recognition.result.passed ? "★" : "↻"}
            </span>

            <h2>
              {recognition.result.passed
                ? "Livello superato!"
                : "Continua ad allenarti"}
            </h2>

            <strong>{recognition.result.accuracy}%</strong>

            <p>
              {recognition.result.passed
                ? "Hai raggiunto la precisione richiesta."
                : "Raggiungi almeno il 90% di precisione."}
            </p>
          </div>

          <div className="recognition-info-grid">
            <article>
              <strong className="positive">
                {recognition.result.correctAnswers}
              </strong>

              <span>Corrette</span>
            </article>

            <article>
              <strong className="negative">
                {recognition.result.incorrectAnswers}
              </strong>

              <span>Errori</span>
            </article>

            <article>
              <strong>{Math.round(recognition.result.duration / 1000)}s</strong>

              <span>Durata</span>
            </article>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowHistory((prev) => !prev)}
          >
            {showHistory ? "Nascondi risposte" : "Rivedi le risposte"}
          </button>

          {showHistory && (
            <div className="recognition-history">
              {recognition.result.history.map((entry) => (
                <article
                  key={entry.position}
                  className={[
                    "recognition-history-item",
                    entry.isCorrect ? "correct" : "incorrect",
                  ].join(" ")}
                >
                  <PlayingCard card={entry.card} size="small" />

                  <div className="recognition-history-info">
                    <strong>{entry.card.name}</strong>

                    <span>Tua risposta: {formatCount(entry.userAnswer)}</span>

                    <span>
                      Valore corretto: {formatCount(entry.correctAnswer)}
                    </span>
                  </div>

                  <span className="recognition-history-icon">
                    {entry.isCorrect ? "✓" : "✕"}
                  </span>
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

          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Torna al percorso
          </button>
        </section>
      )}
    </div>
  );
}
