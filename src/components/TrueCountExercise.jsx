import { useState } from "react";

import DeckShoe from "./DeckShoe";
import ProgressBar from "./ProgressBar";

import {
  createTrueCountQuestions,
  evaluateTrueCount,
  getTrueCountResult,
  TRUE_COUNT_QUESTION_COUNT,
  TRUE_COUNT_MIN_ACCURACY,
} from "../utils/trueCount";

import { formatDecks } from "../utils/deckEstimation";

import { getCountingSystem } from "../data/countingSystems";

import useSessionReporter from "../hooks/useSessionReporter";

import { formatCount } from "../utils/counting";

import "../styles/deck-estimation.css";
import "../styles/true-count.css";

export default function TrueCountExercise({
  systemId,
  level,
  onBack,
  onComplete,
}) {
  const system = getCountingSystem(systemId);

  const [status, setStatus] = useState("idle");

  const [questions, setQuestions] = useState([]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const [selectedAnswer, setSelectedAnswer] = useState(null);

  const [answers, setAnswers] = useState([]);

  const [result, setResult] = useState(null);
  useSessionReporter(result, onComplete);

  const [startedAt, setStartedAt] = useState(null);

  const question = questions[currentIndex];

  const correctAnswers = answers.filter((entry) => entry.isCorrect).length;

  function handleStart() {
    setQuestions(createTrueCountQuestions());

    setCurrentIndex(0);
    setSelectedAnswer(null);
    setAnswers([]);
    setResult(null);
    setStartedAt(Date.now());
    setStatus("playing");
  }

  function handleAnswer(value) {
    if (
      status !== "playing" ||
      selectedAnswer !== null ||
      !question.options.includes(value)
    ) {
      return;
    }

    const evaluation = evaluateTrueCount(question, value);

    setSelectedAnswer(value);

    setAnswers((previous) => [...previous, evaluation]);
  }

  function handleContinue() {
    if (status !== "playing" || selectedAnswer === null) {
      return;
    }

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((previous) => previous + 1);

      setSelectedAnswer(null);

      return;
    }

    const finalResult = {
      ...getTrueCountResult(answers),

      systemId,

      levelId: level.id,

      duration: Date.now() - startedAt,

      completedAt: new Date().toISOString(),
    };

    setResult(finalResult);
    setStatus("finished");
  }

  function handleBack() {
    if (status === "playing") {
      const confirmed = window.confirm("Vuoi abbandonare l'esercizio?");

      if (!confirmed) return;
    }

    onBack();
  }

  function getAnswerClass(value) {
    if (selectedAnswer === null) {
      return "deck-estimation-answer";
    }

    if (value === question.correctAnswer) {
      return "deck-estimation-answer correct";
    }

    if (value === selectedAnswer) {
      return "deck-estimation-answer incorrect";
    }

    return "deck-estimation-answer muted";
  }

  return (
    <div className="deck-estimation true-count">
      <header className="deck-estimation-header">
        <span>
          {system.name} — LIVELLO {level.id}
        </span>

        <h1>True Count</h1>
      </header>

      {/* CONFIGURAZIONE */}

      {status === "idle" && (
        <section className="deck-estimation-panel">
          <div className="true-count-formula">
            <span>TRUE COUNT</span>

            <div className="true-count-fraction">
              <strong>Running Count</strong>

              <strong>Mazzi rimanenti</strong>
            </div>
          </div>

          <h2 className="deck-estimation-centered">
            Impara a calcolare il True Count
          </h2>

          <div className="deck-estimation-stats">
            <article>
              <strong>{TRUE_COUNT_QUESTION_COUNT}</strong>

              <span>Domande</span>
            </article>

            <article>
              <strong>{TRUE_COUNT_MIN_ACCURACY}%</strong>

              <span>Precisione minima</span>
            </article>
          </div>

          <div className="deck-estimation-note">
            <h3>Come funziona</h3>

            <p>
              Ti verranno forniti il Running Count e il numero di mazzi
              rimanenti.
            </p>

            <p>
              Dividi il Running Count per i mazzi rimanenti e seleziona il
              risultato corretto.
            </p>

            <p>In questo esercizio i risultati sono sempre numeri interi.</p>

            <p>
              Ricorda di mantenere il segno positivo o negativo del conteggio.
            </p>

            <p>
              Rispondi correttamente ad almeno 9 domande su 10 per superare il
              livello.
            </p>
          </div>

          <div className="true-count-example">
            <span>ESEMPIO</span>

            <strong>+8 ÷ 2 = +4</strong>

            <p>Running Count +8 con due mazzi rimanenti.</p>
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

      {/* ESERCIZIO */}

      {status === "playing" && question && (
        <section className="deck-estimation-panel">
          <div className="deck-estimation-top">
            <span>
              Domanda {currentIndex + 1}/{questions.length}
            </span>

            <strong>{correctAnswers} corrette</strong>
          </div>

          <ProgressBar
            current={answers.length}
            total={questions.length}
            label="Risposte"
            showPercentage
          />

          <div className="true-count-inputs">
            <article>
              <span>Running Count</span>

              <strong>{formatCount(question.runningCount)}</strong>
            </article>

            <article>
              <span>Mazzi rimanenti</span>

              <strong>{formatDecks(question.remainingDecks)}</strong>
            </article>
          </div>

          <DeckShoe
            initialDecks={question.initialDecks}
            remainingCards={question.remainingCards}
          />

          <h2 className="deck-estimation-centered">Qual è il True Count?</h2>

          <div className="deck-estimation-options">
            {question.options.map((value) => (
              <button
                key={value}
                type="button"
                className={getAnswerClass(value)}
                disabled={selectedAnswer !== null}
                onClick={() => handleAnswer(value)}
              >
                <strong>{formatCount(value)}</strong>
              </button>
            ))}
          </div>

          {selectedAnswer !== null && (
            <>
              <div
                className={`deck-estimation-feedback ${
                  selectedAnswer === question.correctAnswer
                    ? "correct"
                    : "incorrect"
                }`}
                aria-live="polite"
              >
                <strong>
                  {selectedAnswer === question.correctAnswer
                    ? "Risposta corretta!"
                    : "Risposta errata"}
                </strong>

                <div className="true-count-calculation">
                  {formatCount(question.runningCount)}

                  {" ÷ "}

                  {formatDecks(question.remainingDecks)}

                  {" = "}

                  {formatCount(question.correctAnswer)}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleContinue}
              >
                {currentIndex === questions.length - 1
                  ? "Vedi risultato"
                  : "Continua"}
              </button>
            </>
          )}

          <button
            type="button"
            className="deck-estimation-abandon"
            onClick={handleBack}
          >
            Abbandona esercizio
          </button>
        </section>
      )}

      {/* RISULTATO */}

      {status === "finished" && result && (
        <section className="deck-estimation-panel">
          <div
            className={`deck-estimation-result ${
              result.passed ? "passed" : "failed"
            }`}
          >
            <span>{result.passed ? "✓" : "↻"}</span>

            <h2>
              {result.passed ? "Livello superato!" : "Continua ad allenarti"}
            </h2>

            <strong>{result.accuracy}%</strong>

            <p>
              {result.passed
                ? "Requisito di sblocco soddisfatto."
                : "Raggiungi almeno il 90% di precisione."}
            </p>
          </div>

          <div className="deck-estimation-stats">
            <article>
              <strong className="positive">{result.correct}</strong>

              <span>Corrette</span>
            </article>

            <article>
              <strong className="negative">{result.incorrect}</strong>

              <span>Errori</span>
            </article>

            <article>
              <strong>{Math.round(result.duration / 1000)}s</strong>

              <span>Durata</span>
            </article>

            <article>
              <strong>{result.total}</strong>

              <span>Domande</span>
            </article>
          </div>

          <h3>Correzione delle risposte</h3>

          <div className="deck-estimation-history">
            {result.history.map((entry) => (
              <article
                key={entry.questionId}
                className={`deck-estimation-history-item ${
                  entry.isCorrect ? "correct" : "incorrect"
                }`}
              >
                <div>
                  <strong>Domanda {entry.questionId}</strong>

                  <p>Running Count: {formatCount(entry.runningCount)}</p>

                  <p>Mazzi: {formatDecks(entry.remainingDecks)}</p>

                  <p>Tua risposta: {formatCount(entry.userAnswer)}</p>

                  <div className="true-count-history-calculation">
                    {formatCount(entry.runningCount)}
                    {" ÷ "}
                    {formatDecks(entry.remainingDecks)}
                    {" = "}
                    {formatCount(entry.correctAnswer)}
                  </div>
                </div>

                <span>{entry.isCorrect ? "✓" : "✕"}</span>
              </article>
            ))}
          </div>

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
