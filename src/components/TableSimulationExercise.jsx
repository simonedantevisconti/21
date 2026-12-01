import { useState } from "react";

import BlackjackTable from "./BlackjackTable";
import NumericKeypad from "./NumericKeypad";
import ProgressBar from "./ProgressBar";
import PlayingCard from "./PlayingCard";

import useSessionReporter from "../hooks/useSessionReporter";

import {
  createBlackjackGame,
  startBlackjackRound,
  performBlackjackAction,
  getAvailableActions,
  INITIAL_CREDITS,
  VIRTUAL_BET,
  SIMULATION_ROUNDS,
} from "../utils/blackjack/gameEngine";

import {
  evaluateSimulationCount,
  getSimulationResult,
} from "../utils/blackjack/simulationResult";

import { formatCredits } from "../utils/blackjack/blackjackMath";

import { formatCount } from "../utils/counting";

import { getCountingSystem } from "../data/countingSystems";

import "../styles/deck-estimation.css";
import "../styles/table-simulation.css";

const ACTION_LABELS = {
  hit: "Carta",
  stand: "Stai",
  double: "Raddoppia",
  split: "Dividi",
};

export default function TableSimulationExercise({
  systemId,
  level,
  onBack,
  onComplete,
}) {
  const system = getCountingSystem(systemId);

  const [game, setGame] = useState(() => createBlackjackGame(systemId));

  const [status, setStatus] = useState("idle");
  const [answer, setAnswer] = useState("");
  const [answers, setAnswers] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [result, setResult] = useState(null);
  const [startedAt, setStartedAt] = useState(null);

  useSessionReporter(result, onComplete);

  function handleStart() {
    const initialGame = createBlackjackGame(systemId);

    setGame(startBlackjackRound(initialGame));

    setStartedAt(Date.now());

    setAnswers([]);
    setAnswer("");
    setFeedback(null);
    setResult(null);
    setStatus("playing");
  }

  function handleAction(action) {
    if (feedback !== null) return;

    setGame((previous) => performBlackjackAction(previous, action));
  }

  function handleCountAnswer(value) {
    if (game.status !== "finished" || feedback !== null) {
      return;
    }

    const evaluation = evaluateSimulationCount(game, value);

    setFeedback(evaluation);

    setAnswers((previous) => [...previous, evaluation]);
  }

  function handleContinue() {
    if (!feedback) return;

    if (game.roundNumber >= SIMULATION_ROUNDS || game.credits < VIRTUAL_BET) {
      const finalResult = {
        ...getSimulationResult(answers, game),

        duration:
          startedAt === null ? null : Math.max(0, Date.now() - startedAt),
      };

      setResult(finalResult);
      setStatus("finished");

      return;
    }

    setAnswer("");
    setFeedback(null);

    setGame((previous) => startBlackjackRound(previous));
  }

  function handleBack() {
    if (
      status === "playing" &&
      !window.confirm("Vuoi abbandonare la simulazione?")
    ) {
      return;
    }

    onBack();
  }

  const availableActions = getAvailableActions(game);

  return (
    <div className="table-simulation">
      <header className="deck-estimation-header">
        <span>
          {system.name} — LIVELLO {level.id}
        </span>

        <h1>Simulazione del tavolo</h1>
      </header>

      {/* INTRODUZIONE */}

      {status === "idle" && (
        <section className="deck-estimation-panel">
          <div className="simulation-intro">
            <PlayingCard faceDown size="large" />

            <h2>La prova finale</h2>
          </div>

          <div className="deck-estimation-stats">
            <article>
              <strong>{SIMULATION_ROUNDS}</strong>
              <span>Mani iniziali</span>
            </article>

            <article>
              <strong>{INITIAL_CREDITS}</strong>
              <span>Crediti virtuali</span>
            </article>

            <article>
              <strong>6</strong>
              <span>Mazzi</span>
            </article>

            <article>
              <strong>90%</strong>
              <span>Precisione minima</span>
            </article>
          </div>

          <div className="deck-estimation-note">
            <h3>Come funziona</h3>

            <p>Affronta dieci mani al tavolo virtuale del blackjack.</p>

            <p>
              Mantieni il Running Count delle carte visibili, comprese quelle
              del dealer quando vengono scoperte.
            </p>

            <p>
              Il conteggio è cumulativo: non riparte da zero dopo ogni mano.
            </p>

            <p>
              Al termine di ogni mano dovrai inserire il Running Count attuale.
            </p>

            <p>
              Per completare il corso devi rispondere correttamente ad almeno
              nove verifiche su dieci.
            </p>

            <p>Il saldo virtuale non determina il superamento del livello.</p>

            <p>Nessun credito è convertibile in denaro reale.</p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleStart}
          >
            Inizia simulazione
          </button>

          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Torna al percorso
          </button>
        </section>
      )}

      {/* TAVOLO */}

      {status === "playing" && (
        <section className="simulation-game">
          <ProgressBar
            current={answers.length}
            total={SIMULATION_ROUNDS}
            label="Verifiche completate"
            showPercentage
          />

          <div className="simulation-stats">
            <article>
              <span>Mano</span>

              <strong>
                {game.roundNumber}/{SIMULATION_ROUNDS}
              </strong>
            </article>

            <article>
              <span>Crediti virtuali</span>

              <strong>{formatCredits(game.credits)}</strong>
            </article>

            <article>
              <span>Carte osservate</span>

              <strong>{game.observedCards.length}</strong>
            </article>
          </div>

          <BlackjackTable game={game} />

          {game.status === "playing" && (
            <div className="simulation-actions">
              {Object.entries(ACTION_LABELS).map(([action, label]) => (
                <button
                  key={action}
                  type="button"
                  className={`simulation-action simulation-action--${action}`}
                  disabled={!availableActions.includes(action)}
                  onClick={() => handleAction(action)}
                >
                  <strong>{action.toUpperCase()}</strong>

                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}

          {/* VERIFICA CONTEGGIO */}

          {game.status === "finished" && (
            <section className="deck-estimation-panel">
              <div className="simulation-round-result">
                <span>RISULTATO DELLA MANO</span>

                <strong
                  className={
                    game.roundProfit > 0
                      ? "positive"
                      : game.roundProfit < 0
                        ? "negative"
                        : ""
                  }
                >
                  {game.roundProfit > 0 ? "+" : ""}
                  {formatCredits(game.roundProfit)}
                </strong>

                <small>Crediti virtuali</small>
              </div>

              <h2 className="deck-estimation-centered">
                Qual è il Running Count attuale?
              </h2>

              <p className="simulation-message">
                Considera tutte le carte osservate dall'ultimo mescolamento.
              </p>

              <NumericKeypad
                value={answer}
                onChange={setAnswer}
                onConfirm={handleCountAnswer}
                disabled={feedback !== null}
              />

              {feedback && (
                <>
                  <div
                    className={`deck-estimation-feedback ${
                      feedback.isCorrect ? "correct" : "incorrect"
                    }`}
                  >
                    <strong>
                      {feedback.isCorrect
                        ? "Risposta corretta!"
                        : "Risposta errata"}
                    </strong>

                    <p>
                      Running Count corretto:{" "}
                      {formatCount(feedback.correctAnswer)}
                    </p>
                  </div>

                  {game.shoe.length < 104 &&
                    game.roundNumber < SIMULATION_ROUNDS && (
                      <p className="simulation-message">
                        Il mazzo verrà mescolato. Il conteggio ripartirà da
                        zero.
                      </p>
                    )}

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleContinue}
                  >
                    {game.roundNumber >= SIMULATION_ROUNDS
                      ? "Risultato finale"
                      : "Prossima mano"}
                  </button>
                </>
              )}
            </section>
          )}

          <button
            type="button"
            className="deck-estimation-abandon"
            onClick={handleBack}
          >
            Abbandona simulazione
          </button>
        </section>
      )}

      {/* RISULTATO FINALE */}

      {status === "finished" && result && (
        <section className="deck-estimation-panel">
          <div
            className={`deck-estimation-result ${
              result.passed ? "passed" : "failed"
            }`}
          >
            <span>{result.passed ? "♛" : "↻"}</span>

            <h2>
              {result.passed ? "Corso completato!" : "Continua ad allenarti"}
            </h2>

            <strong>{result.accuracy}%</strong>

            <p>
              {result.passed
                ? `Hai completato il percorso ${system.name}.`
                : "Devi raggiungere almeno il 90% di precisione."}
            </p>
          </div>

          <div className="deck-estimation-stats">
            <article>
              <strong className="positive">{result.correct}</strong>

              <span>Verifiche corrette</span>
            </article>

            <article>
              <strong className="negative">{result.incorrect}</strong>

              <span>Errori</span>
            </article>

            <article>
              <strong>{formatCredits(result.finalCredits)}</strong>

              <span>Crediti finali</span>
            </article>

            <article>
              <strong>{result.total}</strong>
              <span>Mani completate</span>
            </article>
          </div>

          <h3>Correzione delle verifiche</h3>

          <div className="deck-estimation-history">
            {result.history.map((entry) => (
              <article
                key={entry.roundNumber}
                className={`deck-estimation-history-item ${
                  entry.isCorrect ? "correct" : "incorrect"
                }`}
              >
                <div>
                  <strong>Mano {entry.roundNumber}</strong>

                  <p>Tua risposta: {formatCount(entry.userAnswer)}</p>

                  <p>Conteggio corretto: {formatCount(entry.correctAnswer)}</p>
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
            Ripeti simulazione
          </button>

          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Torna al percorso
          </button>
        </section>
      )}
    </div>
  );
}
