import { useState } from "react";

import ProgressBar from "./ProgressBar";
import PlayingCard from "./PlayingCard";

import useSessionReporter from "../hooks/useSessionReporter";

import {
  createProbabilityQuestions,
  evaluateProbabilityAnswer,
  getProbabilityQuizResult,
  PROBABILITY_QUESTION_COUNT,
  PROBABILITY_MIN_ACCURACY,
} from "../utils/blackjack/probabilityQuiz";

import { getCountingSystem } from "../data/countingSystems";

import "../styles/deck-estimation.css";
import "../styles/blackjack-quiz.css";

export default function ProbabilityQuizExercise({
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
    setQuestions(createProbabilityQuestions());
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

    const evaluation = evaluateProbabilityAnswer(question, value);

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
      ...getProbabilityQuizResult(answers),

      systemId,
      levelId: level.id,

      duration: Date.now() - startedAt,

      completedAt: new Date().toISOString(),
    };

    setResult(finalResult);
    setStatus("finished");
  }

  function handleBack() {
    if (status === "playing" && !window.confirm("Vuoi abbandonare il quiz?")) {
      return;
    }

    onBack();
  }

  function getAnswerClass(value) {
    const classes = ["blackjack-quiz-answer"];

    if (value.length > 4) {
      classes.push("blackjack-quiz-answer--text");
    }

    if (selectedAnswer !== null) {
      if (value === question.correctAnswer) {
        classes.push("correct");
      } else if (value === selectedAnswer) {
        classes.push("incorrect");
      } else {
        classes.push("muted");
      }
    }

    return classes.join(" ");
  }

  return (
    <div className="deck-estimation blackjack-quiz">
      <header className="deck-estimation-header">
        <span>
          {system.name} — LIVELLO {level.id}
        </span>

        <h1>Probabilità e puntate</h1>
      </header>

      {/* INTRODUZIONE */}

      {status === "idle" && (
        <section className="deck-estimation-panel">
          <div className="blackjack-quiz-intro">
            <PlayingCard faceDown size="large" />

            <h2>Comprendi la matematica del gioco</h2>
          </div>

          <div className="deck-estimation-stats">
            <article>
              <strong>{PROBABILITY_QUESTION_COUNT}</strong>

              <span>Domande</span>
            </article>

            <article>
              <strong>{PROBABILITY_MIN_ACCURACY}%</strong>

              <span>Precisione minima</span>
            </article>
          </div>

          <div className="deck-estimation-note">
            <h3>Come funziona</h3>

            <p>
              Rispondi alle domande su probabilità, pagamenti, valore atteso,
              varianza e rischio.
            </p>

            <p>
              Tutti gli importi degli esempi sono espressi in crediti virtuali.
            </p>

            <p>
              Per superare il livello servono almeno 14 risposte corrette su 15.
            </p>

            <p>Non è previsto un limite di tempo.</p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStart}
          >
            Inizia quiz
          </button>

          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Torna al percorso
          </button>
        </section>
      )}

      {/* QUIZ */}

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

          <h2 className="blackjack-quiz-question">{question.question}</h2>

          <div className="blackjack-quiz-options">
            {question.options.map((value) => (
              <button
                key={value}
                type="button"
                className={getAnswerClass(value)}
                disabled={selectedAnswer !== null}
                onClick={() => handleAnswer(value)}
              >
                {value}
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

                <p>Risposta: {question.correctAnswer}</p>

                <p>{question.explanation}</p>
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
            Abbandona quiz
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

            <h2>{result.passed ? "Livello superato!" : "Ripassa la teoria"}</h2>

            <strong>{result.accuracy}%</strong>

            <p>
              {result.passed
                ? "Hai completato la preparazione teorica."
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
                  <strong>{entry.question}</strong>

                  <p>Tua risposta: {entry.userAnswer}</p>

                  <p>Risposta corretta: {entry.correctAnswer}</p>

                  <p>{entry.explanation}</p>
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
            Ripeti quiz
          </button>

          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Torna al percorso
          </button>
        </section>
      )}
    </div>
  );
}
