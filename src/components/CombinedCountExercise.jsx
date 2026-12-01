import { useState, useEffect } from "react";

import PlayingCard from "./PlayingCard";
import DeckShoe from "./DeckShoe";
import ProgressBar from "./ProgressBar";
import NumericKeypad from "./NumericKeypad";
import useSessionReporter from "../hooks/useSessionReporter";

import {
  createCombinedRounds,
  evaluateCombinedAnswer,
  getCombinedResult,
  COMBINED_ROUND_COUNT,
  COMBINED_QUESTION_COUNT,
} from "../utils/combinedCount";

import { getCountingSystem } from "../data/countingSystems";

import { formatCount } from "../utils/counting";

import { formatDecks } from "../utils/deckEstimation";

import "../styles/deck-estimation.css";
import "../styles/true-count.css";
import "../styles/combined-count.css";

const QUESTION_LABELS = {
  "running-count": "Running Count",
  "deck-estimation": "Mazzi rimanenti",
  "true-count": "True Count",
};

export default function CombinedCountExercise({
  systemId,
  level,
  onBack,
  onComplete,
}) {
  const system = getCountingSystem(systemId);

  const [status, setStatus] = useState("idle");

  const [rounds, setRounds] = useState([]);

  const [roundIndex, setRoundIndex] = useState(0);

  const [cardIndex, setCardIndex] = useState(0);

  const [answers, setAnswers] = useState([]);

  const [answer, setAnswer] = useState("");

  const [selectedAnswer, setSelectedAnswer] = useState(null);

  const [startedAt, setStartedAt] = useState(null);

  const [result, setResult] = useState(null);
  useSessionReporter(result, onComplete);

  const round = rounds[roundIndex];

  const correctAnswers = answers.filter((entry) => entry.isCorrect).length;

  const currentQuestionType =
    status === "running-answer"
      ? "running-count"
      : status === "deck-answer"
        ? "deck-estimation"
        : "true-count";

  function handleStart() {
    setRounds(createCombinedRounds(systemId));

    setRoundIndex(0);
    setCardIndex(0);
    setAnswers([]);
    setAnswer("");
    setSelectedAnswer(null);
    setResult(null);
    setStartedAt(Date.now());
    setStatus("playing");
  }

  // Scorrimento automatico delle carte.

  useEffect(() => {
    if (status !== "playing" || !round) {
      return;
    }

    const timer = setTimeout(() => {
      if (cardIndex === round.cards.length - 1) {
        setStatus("running-answer");
      } else {
        setCardIndex((previous) => previous + 1);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [status, cardIndex, round]);

  function handleAnswer(value) {
    if (
      selectedAnswer !== null ||
      !["running-answer", "deck-answer", "true-answer"].includes(status)
    ) {
      return;
    }

    const evaluation = evaluateCombinedAnswer(
      round,
      currentQuestionType,
      value,
    );

    setSelectedAnswer(value);

    setAnswers((previous) => [...previous, evaluation]);
  }

  function handleContinue() {
    if (selectedAnswer === null) {
      return;
    }

    setSelectedAnswer(null);
    setAnswer("");

    if (status === "running-answer") {
      setStatus("deck-answer");
      return;
    }

    if (status === "deck-answer") {
      setStatus("true-answer");
      return;
    }

    if (roundIndex < rounds.length - 1) {
      setRoundIndex((previous) => previous + 1);

      setCardIndex(0);
      setStatus("playing");

      return;
    }

    const finalResult = {
      ...getCombinedResult(answers),

      systemId,

      levelId: level.id,

      duration: Date.now() - startedAt,

      completedAt: new Date().toISOString(),
    };

    setResult(finalResult);
    setStatus("finished");
  }

  function handleBack() {
    if (status !== "idle" && status !== "finished") {
      const confirmed = window.confirm("Vuoi abbandonare l'esercizio?");

      if (!confirmed) return;
    }

    onBack();
  }

  function getCorrectAnswer() {
    if (!round) return null;

    if (status === "running-answer") {
      return round.runningCount;
    }

    if (status === "deck-answer") {
      return round.remainingDecks;
    }

    return round.trueCount;
  }

  function getAnswerClass(value) {
    if (selectedAnswer === null) {
      return "deck-estimation-answer";
    }

    if (value === getCorrectAnswer()) {
      return "deck-estimation-answer correct";
    }

    if (value === selectedAnswer) {
      return "deck-estimation-answer incorrect";
    }

    return "deck-estimation-answer muted";
  }

  const isAnswering = ["running-answer", "deck-answer", "true-answer"].includes(
    status,
  );

  return (
    <div className="deck-estimation combined-count">
      <header className="deck-estimation-header">
        <span>
          {system.name} — LIVELLO {level.id}
        </span>

        <h1>Conteggio combinato</h1>
      </header>

      {/* CONFIGURAZIONE */}

      {status === "idle" && (
        <section className="deck-estimation-panel">
          <div className="combined-intro">
            <PlayingCard faceDown size="large" />

            <h2>Unisci tutte le competenze</h2>
          </div>

          <div className="deck-estimation-stats">
            <article>
              <strong>5</strong>
              <span>Sequenze</span>
            </article>

            <article>
              <strong>15</strong>
              <span>Verifiche</span>
            </article>

            <article>
              <strong>90%</strong>
              <span>Precisione minima</span>
            </article>

            <article>
              <strong>3s</strong>
              <span>Per carta</span>
            </article>
          </div>

          <div className="deck-estimation-note">
            <h3>Come funziona</h3>

            <p>Osserva le carte e mantieni il Running Count a mente.</p>

            <p>
              Al termine di ogni sequenza, rispondi alle tre verifiche: Running
              Count, mazzi rimanenti e True Count.
            </p>

            <p>
              Ogni sequenza è indipendente. Il conteggio riparte sempre da zero.
            </p>

            <p>Le risposte corrette saranno fornite dopo ciascuna verifica.</p>

            <p>
              Per superare il livello servono almeno 14 risposte corrette su 15.
            </p>

            <p>Il True Count viene arrotondato a due cifre decimali.</p>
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

      {/* VISUALIZZAZIONE CARTE */}

      {status === "playing" && round && (
        <section className="deck-estimation-panel">
          <div className="deck-estimation-top">
            <span>
              Sequenza {roundIndex + 1}/{COMBINED_ROUND_COUNT}
            </span>

            <strong>{correctAnswers} corrette</strong>
          </div>

          <ProgressBar
            current={cardIndex + 1}
            total={round.cards.length}
            label="Carte"
            showPercentage
          />

          <div className="combined-card-area">
            <PlayingCard
              key={`${roundIndex}-${cardIndex}`}
              card={round.cards[cardIndex]}
              size="xl"
              animated
            />
          </div>

          <h2 className="deck-estimation-centered">
            Mantieni il conteggio a mente
          </h2>

          <button
            type="button"
            className="deck-estimation-abandon"
            onClick={handleBack}
          >
            Abbandona esercizio
          </button>
        </section>
      )}

      {/* VERIFICHE */}

      {isAnswering && round && (
        <section className="deck-estimation-panel">
          <div className="deck-estimation-top">
            <span>
              Sequenza {roundIndex + 1}/{COMBINED_ROUND_COUNT}
            </span>

            <strong>{correctAnswers} corrette</strong>
          </div>

          <ProgressBar
            current={answers.length}
            total={COMBINED_QUESTION_COUNT}
            label="Verifiche"
            showPercentage
          />

          <div className="combined-steps">
            {["running-answer", "deck-answer", "true-answer"].map(
              (step, index) => (
                <div key={step} className={status === step ? "active" : ""}>
                  <strong>{index + 1}</strong>

                  <span>{["RC", "MAZZI", "TC"][index]}</span>
                </div>
              ),
            )}
          </div>

          {/* RUNNING COUNT */}

          {status === "running-answer" && (
            <>
              <h2 className="deck-estimation-centered">
                Qual è il Running Count?
              </h2>

              <NumericKeypad
                value={answer}
                onChange={setAnswer}
                onConfirm={handleAnswer}
                disabled={selectedAnswer !== null}
              />
            </>
          )}

          {/* STIMA MAZZI */}

          {status === "deck-answer" && (
            <>
              <div className="deck-estimation-capacity">
                Capacità iniziale: {round.initialDecks} mazzi
              </div>

              <DeckShoe
                initialDecks={round.initialDecks}
                remainingCards={round.remainingCards}
              />

              <h2 className="deck-estimation-centered">
                Quanti mazzi sono rimasti?
              </h2>

              <div className="deck-estimation-options">
                {round.deckOptions.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={getAnswerClass(value)}
                    disabled={selectedAnswer !== null}
                    onClick={() => handleAnswer(value)}
                  >
                    <strong>{formatDecks(value)}</strong>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* TRUE COUNT */}

          {status === "true-answer" && (
            <>
              <div className="true-count-inputs">
                <article>
                  <span>Running Count</span>

                  <strong>{formatCount(round.runningCount)}</strong>
                </article>

                <article>
                  <span>Mazzi rimanenti</span>

                  <strong>{formatDecks(round.remainingDecks)}</strong>
                </article>
              </div>

              <h2 className="deck-estimation-centered">
                Qual è il True Count?
              </h2>

              <div className="deck-estimation-options">
                {round.trueCountOptions.map((value) => (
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
            </>
          )}

          {/* FEEDBACK */}

          {selectedAnswer !== null && (
            <>
              <div
                className={`deck-estimation-feedback ${
                  selectedAnswer === getCorrectAnswer()
                    ? "correct"
                    : "incorrect"
                }`}
                aria-live="polite"
              >
                <strong>
                  {selectedAnswer === getCorrectAnswer()
                    ? "Risposta corretta!"
                    : "Risposta errata"}
                </strong>

                <p>
                  Risposta corretta:{" "}
                  {status === "deck-answer"
                    ? formatDecks(getCorrectAnswer())
                    : formatCount(getCorrectAnswer())}
                </p>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleContinue}
              >
                {status === "true-answer"
                  ? roundIndex === rounds.length - 1
                    ? "Vedi risultato"
                    : "Prossima sequenza"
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
              <span>Verifiche</span>
            </article>
          </div>

          <h3>Risultati per competenza</h3>

          {Object.entries(QUESTION_LABELS).map(([type, label]) => {
            const entries = result.history.filter(
              (entry) => entry.type === type,
            );

            const correct = entries.filter((entry) => entry.isCorrect).length;

            return (
              <ProgressBar
                key={type}
                current={correct}
                total={entries.length}
                label={label}
                showPercentage
              />
            );
          })}

          <h3>Correzione delle risposte</h3>

          <div className="deck-estimation-history">
            {result.history.map((entry) => (
              <article
                key={`${entry.roundId}-${entry.type}`}
                className={`deck-estimation-history-item ${
                  entry.isCorrect ? "correct" : "incorrect"
                }`}
              >
                <div>
                  <strong>
                    Sequenza {entry.roundId}
                    {" — "}
                    {QUESTION_LABELS[entry.type]}
                  </strong>

                  <p>Tua risposta: {entry.userAnswer}</p>

                  <p>Risposta corretta: {entry.correctAnswer}</p>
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
