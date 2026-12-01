import { useState } from "react";

import PlayingCard from "./PlayingCard";
import ProgressBar from "./ProgressBar";

import useSessionReporter from "../hooks/useSessionReporter";

import {
  createBlackjackQuestions,
  evaluateBlackjackAnswer,
  getBlackjackQuizResult,
  BLACKJACK_QUESTION_COUNT,
  BLACKJACK_MIN_ACCURACY,
} from "../utils/blackjack/blackjackQuiz";

import { getCountingSystem } from "../data/countingSystems";

import "../styles/deck-estimation.css";
import "../styles/blackjack-quiz.css";

export default function BlackjackQuizExercise({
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
    setQuestions(createBlackjackQuestions());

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

    const evaluation = evaluateBlackjackAnswer(question, value);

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
      ...getBlackjackQuizResult(answers),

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
      const confirmed = window.confirm("Vuoi abbandonare il quiz?");

      if (!confirmed) return;
    }

    onBack();
  }

  function getAnswerClass(value) {
    if (selectedAnswer === null) {
      return "blackjack-quiz-answer";
    }

    if (value === question.correctAnswer) {
      return "blackjack-quiz-answer correct";
    }

    if (value === selectedAnswer) {
      return "blackjack-quiz-answer incorrect";
    }

    return "blackjack-quiz-answer muted";
  }

  return (
    <div className="deck-estimation blackjack-quiz">
      <header className="deck-estimation-header">
        <span>
          {system.name} — LIVELLO {level.id}
        </span>

        <h1>Regole del blackjack</h1>
      </header>

      {/* CONFIGURAZIONE */}

      {status === "idle" && (
        <section className="deck-estimation-panel">
          <div className="blackjack-quiz-intro">
            <PlayingCard faceDown size="large" />

            <h2>Conosci le regole del gioco</h2>
          </div>

          <div className="deck-estimation-stats">
            <article>
              <strong>{BLACKJACK_QUESTION_COUNT}</strong>

              <span>Domande</span>
            </article>

            <article>
              <strong>{BLACKJACK_MIN_ACCURACY}%</strong>

              <span>Precisione minima</span>
            </article>
          </div>

          <div className="deck-estimation-note">
            <h3>Come funziona</h3>

            <p>Rispondi alle domande riguardanti le regole del blackjack.</p>

            <p>
              Dovrai riconoscere il valore delle mani e il significato delle
              azioni disponibili.
            </p>

            <p>
              Non confondere il valore delle carte nel blackjack con il loro
              valore nei sistemi di conteggio.
            </p>

            <p>
              Servono almeno 14 risposte corrette su 15 per superare il livello.
            </p>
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

          {question.cards.length > 0 && (
            <div className="blackjack-quiz-cards">
              {question.cards.map((card) => (
                <PlayingCard key={card.id} card={card} size="small" animated />
              ))}
            </div>
          )}

          <h2 className="blackjack-quiz-question">{question.question}</h2>

          <div className="blackjack-quiz-options">
            {question.options.map((value) => (
              <button
                key={value}
                type="button"
                className={[
                  getAnswerClass(value),
                  value.length > 4 ? "blackjack-quiz-answer--text" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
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

            <h2>{result.passed ? "Livello superato!" : "Ripassa le regole"}</h2>

            <strong>{result.accuracy}%</strong>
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

                  {entry.cards.length > 0 && (
                    <div className="blackjack-history-cards">
                      {entry.cards.map((card) => (
                        <PlayingCard key={card.id} card={card} size="small" />
                      ))}
                    </div>
                  )}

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
