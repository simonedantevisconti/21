import { useState } from "react";

import useSessionReporter from "../hooks/useSessionReporter";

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
  freeMode = false,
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
      checkpointsEnabled: Boolean(level.checkpoints),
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
    setAnswer("");
  }

  function handleFinish(action) {
    action();
  }

  const result = training.result;

  useSessionReporter(training.isFinished ? result : null, onComplete);

  const resultSpeed = result ? getTrainingSpeed(result.speedId) : null;

  const earnsStar =
    !freeMode && result?.isCorrect && result.speedId !== "manual";

  const unlocksNextLevel =
    !freeMode && result?.isCorrect && result.speedId === "easy";

  const displayedStars = earnsStar
    ? [...new Set([...earnedStars, result.speedId])]
    : earnedStars;

  const checkpointCount = level.checkpoints
    ? Math.floor(level.cardCount / 52) * 2
    : 0;

  return (
    <div className="running-exercise">
      <header className="running-exercise-header">
        <span>
          {system.name} —{" "}
          {freeMode ? "ALLENAMENTO LIBERO" : `LIVELLO ${level.id}`}
        </span>

        <h1>{level.title}</h1>
      </header>

      {/* CONFIGURAZIONE */}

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

            {level.checkpoints && (
              <>
                <article>
                  <strong>{checkpointCount}</strong>
                  <span>Checkpoint intermedi</span>
                </article>

                <article>
                  <strong>{checkpointCount + 1}</strong>
                  <span>Verifiche totali</span>
                </article>
              </>
            )}
          </div>

          {!freeMode && (
            <div className="running-stars">
              <h3>Stelle ottenute</h3>

              <LevelStars earnedStars={earnedStars} />
            </div>
          )}

          <SpeedSelector value={speedId} onChange={setSpeedId} />

          <div className="running-instructions">
            <h3>Obiettivo</h3>

            <p>
              Parti da zero e mantieni il conteggio a mente durante tutta la
              sequenza. Al termine inserisci il Running Count.
            </p>

            {level.checkpoints ? (
              <>
                <p>
                  Durante la sequenza verranno presentati {checkpointCount}{" "}
                  checkpoint in posizioni casuali.
                </p>

                <p>
                  Mantieni sempre il conteggio accumulato dall'inizio. Non
                  ripartire da zero dopo un checkpoint.
                </p>

                <p>
                  {freeMode
                    ? "Rispondi correttamente a tutte le verifiche."
                    : "Per ottenere la stella dovrai rispondere correttamente a tutte le verifiche, compresa quella finale."}
                </p>

                <p>
                  Le soluzioni verranno mostrate soltanto al termine
                  dell'esercizio.
                </p>
              </>
            ) : (
              <p>
                {freeMode
                  ? "Inserisci il conteggio finale corretto."
                  : "La risposta deve essere esatta per ottenere la stella."}
              </p>
            )}

            {!freeMode && (
              <p>Supera Easy per sbloccare il livello successivo.</p>
            )}

            {!freeMode && speedId === "manual" && (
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
            {freeMode ? "Torna alla configurazione" : "Torna al percorso"}
          </button>
        </section>
      )}

      {/* COUNTDOWN */}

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

      {/* ALLENAMENTO IN CORSO */}

      {(training.isPlaying || training.isPaused) && (
        <section className="running-panel">
          <ProgressBar
            current={training.cardsSeen}
            total={training.totalCards}
            label="Carte visualizzate"
            showPercentage
          />

          {level.checkpoints && (
            <div className="running-checkpoint-counter">
              <span>Checkpoint completati</span>

              <strong>
                {training.checkpointAnswers.length}/{training.checkpointCount}
              </strong>
            </div>
          )}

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

      {/* CHECKPOINT E RISPOSTA FINALE */}

      {training.status === "answering" && (
        <section className="running-panel">
          <ProgressBar
            current={training.cardsSeen}
            total={training.totalCards}
            label="Carte visualizzate"
            showPercentage
          />

          {training.isIntermediateAnswer && (
            <div className="running-checkpoint">
              <span>⚑</span>

              <h2>
                Checkpoint {training.checkpointNumber}/
                {training.checkpointCount}
              </h2>

              <p>Mantieni il conteggio accumulato dall'inizio.</p>
            </div>
          )}

          {!training.isIntermediateAnswer && level.checkpoints && (
            <div className="running-checkpoint running-checkpoint--final">
              <span>★</span>

              <h2>Verifica finale</h2>

              <p>Hai completato tutte le carte della sequenza.</p>
            </div>
          )}

          <div className="running-card-area">
            <PlayingCard faceDown size="medium" />
          </div>

          <h2 className="running-centered">
            {training.isIntermediateAnswer
              ? "Qual è il conteggio attuale?"
              : "Qual è il conteggio finale?"}
          </h2>

          <p className="running-message">
            {training.cardsSeen} carte visualizzate su {training.totalCards}.
          </p>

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

      {/* RISULTATO FINALE */}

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
              {result.checkpointsEnabled
                ? result.isCorrect
                  ? "Tutte le verifiche superate!"
                  : "Verifiche non superate"
                : result.isCorrect
                  ? "Risposta corretta!"
                  : "Risposta errata"}
            </h2>

            <p>
              {result.isCorrect
                ? "Hai mantenuto correttamente il conteggio."
                : "Continua ad allenarti per migliorare."}
            </p>
          </div>

          {/* STELLE */}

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

          {result.isCorrect && result.speedId === "manual" && (
            <div className="running-manual-result">
              <p>
                {freeMode
                  ? "Allenamento manuale completato."
                  : "Esercizio manuale completato. Nessuna stella assegnata."}
              </p>
            </div>
          )}

          {/* STATISTICHE GENERALI */}

          <div className="running-info-grid">
            <article>
              <strong>{formatCount(result.userAnswer)}</strong>

              <span>
                {result.checkpointsEnabled
                  ? "Risposta finale"
                  : "La tua risposta"}
              </span>
            </article>

            <article>
              <strong>{formatCount(result.correctAnswer)}</strong>

              <span>
                {result.checkpointsEnabled
                  ? "Conteggio finale corretto"
                  : "Conteggio corretto"}
              </span>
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

              <span>
                {result.checkpointsEnabled
                  ? "Errore finale"
                  : "Errore di conteggio"}
              </span>
            </article>

            {result.checkpointsEnabled && (
              <>
                <article>
                  <strong>
                    {result.checkpointStats.correct}/
                    {result.checkpointStats.total}
                  </strong>

                  <span>Verifiche corrette</span>
                </article>

                <article>
                  <strong>{result.checkpointStats.accuracy}%</strong>

                  <span>Precisione verifiche</span>
                </article>
              </>
            )}
          </div>

          {/* RISULTATI CHECKPOINT */}

          {result.checkpointsEnabled && (
            <section className="running-checkpoint-results">
              <h3>Risultato delle verifiche</h3>

              <ProgressBar
                current={result.checkpointStats.correct}
                total={result.checkpointStats.total}
                label="Risposte corrette"
                color={result.isCorrect ? "success" : "pink"}
                showPercentage
              />

              {result.checkpointAnswers.map((entry, index) => (
                <article
                  key={entry.position}
                  className={[
                    "checkpoint-result-item",
                    entry.isCorrect ? "correct" : "incorrect",
                  ].join(" ")}
                >
                  <div className="checkpoint-result-header">
                    <strong>
                      {entry.isFinal
                        ? "Verifica finale"
                        : `Checkpoint ${index + 1}`}
                    </strong>

                    <span>{entry.isCorrect ? "✓" : "✕"}</span>
                  </div>

                  <p>Dopo {entry.position} carte</p>

                  <div className="checkpoint-result-values">
                    <div>
                      <span>La tua risposta</span>

                      <strong
                        className={entry.isCorrect ? "positive" : "negative"}
                      >
                        {formatCount(entry.userAnswer)}
                      </strong>
                    </div>

                    <div>
                      <span>Conteggio corretto</span>

                      <strong>{formatCount(entry.correctAnswer)}</strong>
                    </div>
                  </div>

                  {!entry.isCorrect && (
                    <p className="checkpoint-result-error">
                      Errore di conteggio: {entry.difference}
                    </p>
                  )}
                </article>
              ))}
            </section>
          )}

          {/* CORREZIONE COMPLETA */}

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowHistory((prev) => !prev)}
          >
            {showHistory ? "Nascondi correzione" : "Mostra correzione"}
          </button>

          {showHistory && (
            <div className="running-history">
              {result.history.map((entry) => {
                const checkpoint = result.checkpointAnswers?.find(
                  (item) => item.position === entry.position,
                );

                return (
                  <article
                    className={[
                      "running-history-item",
                      checkpoint && result.checkpointsEnabled
                        ? "running-history-item--checkpoint"
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    key={entry.position}
                  >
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

                      {checkpoint && result.checkpointsEnabled && (
                        <small className="running-history-checkpoint">
                          {checkpoint.isFinal
                            ? "Verifica finale"
                            : "⚑ Checkpoint"}
                        </small>
                      )}
                    </div>

                    <div className="running-history-total">
                      <span>Totale</span>

                      <strong>{formatCount(entry.runningCount)}</strong>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* AZIONI FINALI */}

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
            {freeMode ? "Torna alla configurazione" : "Torna al percorso"}
          </button>
        </section>
      )}
    </div>
  );
}
