import { useState } from "react";

import DeckShoe from "./DeckShoe";
import ProgressBar from "./ProgressBar";

import useSessionReporter from "../hooks/useSessionReporter";

import {
  createEstimationQuestions,
  evaluateEstimation,
  getEstimationResult,
  formatDecks,
  ESTIMATION_QUESTION_COUNT,
  ESTIMATION_MIN_ACCURACY,
} from "../utils/deckEstimation";

import { getCountingSystem } from "../data/countingSystems";

import "../styles/deck-estimation.css";

export default function DeckEstimationExercise({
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

  const correctAnswers = answers.filter((answer) => answer.isCorrect).length;

  function handleStart() {
    const newQuestions = createEstimationQuestions(
      ESTIMATION_QUESTION_COUNT,
      6,
    );

    setQuestions(newQuestions);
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

    const evaluation = evaluateEstimation(question, value);

    setSelectedAnswer(value);

    setAnswers((previous) => [...previous, evaluation]);
  }

  function handleContinue() {
    if (status !== "playing" || selectedAnswer === null) {
      return;
    }

    const isLastQuestion = currentIndex === questions.length - 1;

    if (!isLastQuestion) {
      setCurrentIndex((previous) => previous + 1);

      setSelectedAnswer(null);

      return;
    }

    const finalResult = {
      ...getEstimationResult(answers),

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
    <div className="deck-estimation">
      <header className="deck-estimation-header">
        <span>
          {system.name} — LIVELLO {level.id}
        </span>

        <h1>Stima dei mazzi</h1>
      </header>

      {/* CONFIGURAZIONE */}

      {status === "idle" && (
        <section className="deck-estimation-panel">
          <DeckShoe initialDecks={6} remainingCards={208} />

          <h2 className="deck-estimation-centered">
            Impara a stimare le carte rimanenti
          </h2>

          <div className="deck-estimation-stats">
            <article>
              <strong>{ESTIMATION_QUESTION_COUNT}</strong>

              <span>Domande</span>
            </article>

            <article>
              <strong>{ESTIMATION_MIN_ACCURACY}%</strong>

              <span>Precisione minima</span>
            </article>
          </div>

          <div className="deck-estimation-note">
            <h3>Come funziona</h3>

            <p>
              Osserva il contenitore virtuale e stima il numero di mazzi
              rimasti.
            </p>

            <p>Il contenitore ha una capacità massima di sei mazzi.</p>

            <p>
              Le risposte possono comprendere anche frazioni di mezzo mazzo.
            </p>

            <p>Un mazzo corrisponde a 52 carte, mezzo mazzo a 26 carte.</p>

            <p>
              Rispondi correttamente ad almeno 9 domande su 10 per superare il
              livello.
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

          <div className="deck-estimation-capacity">
            Capacità massima: {question.initialDecks} mazzi
          </div>

          <DeckShoe
            initialDecks={question.initialDecks}
            remainingCards={question.remainingCards}
          />

          <h2 className="deck-estimation-centered">
            Quanti mazzi sono rimasti?
          </h2>

          <div className="deck-estimation-options">
            {question.options.map((value) => (
              <button
                key={value}
                type="button"
                className={getAnswerClass(value)}
                disabled={selectedAnswer !== null}
                onClick={() => handleAnswer(value)}
              >
                <strong>{formatDecks(value)}</strong>

                <span>{value === 1 ? "Mazzo" : "Mazzi"}</span>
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

                <p>
                  Sono rimasti {formatDecks(question.correctAnswer)} mazzi,
                  equivalenti a {question.remainingCards} carte.
                </p>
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

                  <p>Tua risposta: {formatDecks(entry.userAnswer)}</p>

                  <p>Risposta corretta: {formatDecks(entry.correctAnswer)}</p>

                  <p>Carte rimanenti: {entry.remainingCards}</p>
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
