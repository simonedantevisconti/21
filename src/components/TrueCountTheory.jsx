import { useState } from "react";

import { calculateTrueCount } from "../utils/trueCount";

import { formatDecks } from "../utils/deckEstimation";

import "../styles/true-count-theory.css";

const EXAMPLES = [
  {
    runningCount: 6,
    remainingDecks: 3,
  },
  {
    runningCount: 6,
    remainingDecks: 1,
  },
  {
    runningCount: -8,
    remainingDecks: 4,
  },
  {
    runningCount: 3,
    remainingDecks: 1.5,
  },
];

function formatValue(value) {
  return (
    (value > 0 ? "+" : "") +
    value.toLocaleString("it-IT", {
      maximumFractionDigits: 2,
    })
  );
}

export default function TrueCountTheory({ systemId }) {
  const [runningCount, setRunningCount] = useState(6);

  const [remainingDecks, setRemainingDecks] = useState(3);

  const trueCount = calculateTrueCount(runningCount, remainingDecks);

  const requiresAceSideCount =
    systemId === "hi-opt-1" || systemId === "hi-opt-2";

  return (
    <section className="theory-section true-count-theory">
      <h2>True Count (TC)</h2>

      <div className="theory-note">
        <p>
          Il Running Count rappresenta il conteggio accumulato delle carte
          osservate.
        </p>

        <p>
          Il True Count normalizza questo valore rispetto alla quantità di mazzi
          ancora disponibili.
        </p>

        <p>
          Lo stesso Running Count può assumere significati matematici differenti
          a seconda delle carte rimanenti.
        </p>
      </div>

      <div className="tc-theory-formula">
        <strong>TC =</strong>

        <div>
          <span>Running Count</span>

          <span>Mazzi rimanenti</span>
        </div>
      </div>

      <h3>Esempi di calcolo</h3>

      <div className="tc-theory-examples">
        {EXAMPLES.map((example) => (
          <article key={`${example.runningCount}-${example.remainingDecks}`}>
            <div>
              <span>Running Count</span>

              <strong>{formatValue(example.runningCount)}</strong>
            </div>

            <span>÷</span>

            <div>
              <span>Mazzi</span>

              <strong>{formatDecks(example.remainingDecks)}</strong>
            </div>

            <span>=</span>

            <div>
              <span>True Count</span>

              <strong>
                {formatValue(
                  calculateTrueCount(
                    example.runningCount,
                    example.remainingDecks,
                  ),
                )}
              </strong>
            </div>
          </article>
        ))}
      </div>

      <h3>Calcolatore interattivo</h3>

      <div className="tc-theory-calculator">
        <label>
          <span>Running Count</span>

          <strong>{formatValue(runningCount)}</strong>

          <input
            type="range"
            min="-24"
            max="24"
            step="1"
            value={runningCount}
            onChange={(event) => setRunningCount(Number(event.target.value))}
          />
        </label>

        <label>
          <span>Mazzi rimanenti</span>

          <strong>{formatDecks(remainingDecks)}</strong>

          <input
            type="range"
            min="0.5"
            max="8"
            step="0.5"
            value={remainingDecks}
            onChange={(event) => setRemainingDecks(Number(event.target.value))}
          />
        </label>

        <div className="tc-theory-result">
          <span>True Count</span>

          <strong>{formatValue(trueCount)}</strong>

          <p>
            {formatValue(runningCount)}
            {" ÷ "}
            {formatDecks(remainingDecks)}
          </p>
        </div>
      </div>

      {requiresAceSideCount && (
        <div className="theory-note">
          <h3>Il ruolo degli assi</h3>

          <p>
            In questo metodo gli assi hanno valore zero nel Running Count. Per
            questo motivo il conteggio principale non conserva direttamente
            l'informazione sulla loro frequenza.
          </p>

          <p>Approfondiremo separatamente il conteggio degli assi.</p>
        </div>
      )}

      <div className="theory-note">
        <h3>Attenzione</h3>

        <p>
          Il True Count è una misura della composizione relativa delle carte
          osservate rispetto ai mazzi rimanenti.
        </p>

        <p>
          Non rappresenta una probabilità diretta di vincere la prossima mano e
          non garantisce un risultato positivo.
        </p>

        <p>
          I valori numerici di sistemi diversi non devono essere interpretati
          automaticamente come equivalenti.
        </p>
      </div>
    </section>
  );
}
