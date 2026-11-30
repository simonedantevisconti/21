import { useState } from "react";

import {
  calculateExpectedValue,
  calculateVariance,
  calculateStandardDeviation,
  calculateHouseEdge,
  calculateVirtualPayout,
  formatCredits,
} from "../utils/blackjack/blackjackMath";

import "../styles/probability-theory.css";

const OUTCOMES = [
  { id: "win", label: "Vittoria" },
  { id: "loss", label: "Sconfitta" },
  { id: "push", label: "Pareggio" },
  { id: "blackjack", label: "Blackjack" },
  { id: "surrender", label: "Resa" },
];

export default function ProbabilityTheory() {
  const [bet, setBet] = useState(10);
  const [outcome, setOutcome] = useState("win");

  const [winProbability, setWinProbability] = useState(48);

  const lossProbability = 100 - winProbability;

  const outcomes = [
    {
      probability: winProbability / 100,
      profit: 10,
    },
    {
      probability: lossProbability / 100,
      profit: -10,
    },
  ];

  const expectedValue = calculateExpectedValue(outcomes);

  const variance = calculateVariance(outcomes);

  const standardDeviation = calculateStandardDeviation(outcomes);

  const houseEdge = calculateHouseEdge(expectedValue, 10);

  const payout = calculateVirtualPayout(bet, outcome);

  function formatSigned(value) {
    return (value > 0 ? "+" : "") + formatCredits(value);
  }

  return (
    <section className="theory-section probability-theory">
      <h2>Probabilità, puntate e rischio</h2>

      <div className="theory-note">
        <p>
          Conoscere le regole del blackjack non elimina la componente casuale
          del gioco.
        </p>

        <p>
          La probabilità descrive la possibilità matematica che un evento si
          verifichi.
        </p>

        <p>
          Non permette di conoscere con certezza il risultato della prossima
          mano.
        </p>
      </div>

      <h3>Probabilità</h3>

      <div className="probability-formula">
        <strong>P =</strong>

        <div>
          <span>Eventi favorevoli</span>
          <span>Eventi possibili</span>
        </div>
      </div>

      <div className="theory-note">
        <p>
          Questa formula si applica quando gli esiti elementari sono
          equiprobabili.
        </p>

        <p>
          In un mazzo completo sono presenti quattro assi su cinquantadue carte.
        </p>

        <p>
          La probabilità di estrarre un asso da quel mazzo è 4 / 52, circa
          7,69%.
        </p>
      </div>

      <h3>Funzionamento delle puntate</h3>

      <div className="theory-note">
        <p>
          Una puntata rappresenta la quantità di crediti impegnati in una mano.
        </p>

        <p>
          Una normale vittoria con pagamento 1:1 restituisce la puntata iniziale
          e un profitto dello stesso valore.
        </p>

        <p>
          Un blackjack naturale con pagamento 3:2 produce un profitto pari a una
          volta e mezzo la puntata.
        </p>

        <p>
          Le regole e i pagamenti possono cambiare tra diverse configurazioni.
        </p>
      </div>

      <h3>Calcolatore dei pagamenti</h3>

      <div className="probability-calculator">
        <label className="probability-range">
          <span>Puntata virtuale</span>

          <strong>{bet} crediti</strong>

          <input
            type="range"
            min="10"
            max="100"
            step="10"
            value={bet}
            onChange={(event) => setBet(Number(event.target.value))}
          />
        </label>

        <label className="probability-select">
          <span>Risultato della mano</span>

          <select
            value={outcome}
            onChange={(event) => setOutcome(event.target.value)}
          >
            {OUTCOMES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className="probability-result-grid">
          <article>
            <span>Profitto netto</span>

            <strong
              className={
                payout.profit > 0
                  ? "positive"
                  : payout.profit < 0
                    ? "negative"
                    : ""
              }
            >
              {formatSigned(payout.profit)}
            </strong>
          </article>

          <article>
            <span>Crediti restituiti</span>

            <strong>{formatCredits(payout.returned)}</strong>
          </article>
        </div>
      </div>

      <h3>Valore atteso (EV)</h3>

      <div className="theory-note">
        <p>
          Il valore atteso rappresenta il risultato medio teorico di un evento
          ripetuto molte volte.
        </p>

        <p>
          Si calcola moltiplicando il profitto di ogni possibile esito per la
          sua probabilità e sommando i risultati.
        </p>

        <p>Non rappresenta il risultato garantito di una singola mano.</p>
      </div>

      <div className="probability-formula">
        <strong>EV = Σ(p × x)</strong>
      </div>

      <h3>Calcolatore del valore atteso</h3>

      <div className="probability-calculator">
        <p>
          Esempio matematico semplificato con due soli esiti e una puntata
          virtuale di 10 crediti.
        </p>

        <label className="probability-range">
          <span>Probabilità di vittoria</span>

          <strong>{winProbability}%</strong>

          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={winProbability}
            onChange={(event) => setWinProbability(Number(event.target.value))}
          />
        </label>

        <div className="probability-distribution">
          <div
            className="probability-win-bar"
            style={{
              width: `${winProbability}%`,
            }}
          />

          <div
            className="probability-loss-bar"
            style={{
              width: `${lossProbability}%`,
            }}
          />
        </div>

        <div className="probability-legend">
          <span className="positive">Vittoria: {winProbability}%</span>

          <span className="negative">Sconfitta: {lossProbability}%</span>
        </div>

        <div className="probability-result-grid">
          <article>
            <span>Valore atteso</span>

            <strong
              className={
                expectedValue > 0
                  ? "positive"
                  : expectedValue < 0
                    ? "negative"
                    : ""
              }
            >
              {formatSigned(expectedValue)}
            </strong>
          </article>

          <article>
            <span>Vantaggio del banco</span>

            <strong>{formatCredits(houseEdge)}%</strong>
          </article>

          <article>
            <span>Varianza</span>

            <strong>{formatCredits(variance)}</strong>
          </article>

          <article>
            <span>Deviazione standard</span>

            <strong>{formatCredits(standardDeviation)}</strong>
          </article>
        </div>

        <p className="probability-disclaimer">
          Le probabilità di questo esempio sono ipotetiche. Non rappresentano
          quelle effettive di un tavolo di blackjack.
        </p>
      </div>

      <h3>Vantaggio matematico del banco</h3>

      <div className="theory-note">
        <p>
          Il vantaggio del banco esprime la perdita media teorica del giocatore
          rispetto alla puntata iniziale.
        </p>

        <p>Dipende dalle regole, dai pagamenti e dalle decisioni adottate.</p>

        <p>
          Un vantaggio del banco dell'1% significa una perdita attesa di un
          credito ogni cento crediti inizialmente impegnati.
        </p>

        <p>Non significa perdere esattamente un credito ogni cento giocati.</p>
      </div>

      <h3>Varianza e rischio</h3>

      <div className="theory-note">
        <p>
          La varianza misura quanto i risultati possono discostarsi dal valore
          atteso.
        </p>

        <p>
          Anche in presenza di un valore atteso positivo possono verificarsi
          sequenze di perdite.
        </p>

        <p>
          Aumentare una puntata aumenta l'esposizione economica, senza
          modificare da solo la probabilità di vittoria della mano.
        </p>

        <p>Nessun sistema di conteggio elimina il rischio di perdita.</p>
      </div>

      <h3>Conteggio e composizione delle carte</h3>

      <div className="theory-note">
        <p>
          Running Count, True Count e conteggio separato degli assi descrivono
          informazioni relative alle carte osservate.
        </p>

        <p>Il True Count non è direttamente una percentuale di vittoria.</p>

        <p>
          Il rapporto tra conteggio e valore atteso dipende dal metodo
          utilizzato, dalle regole e dalla composizione delle carte rimanenti.
        </p>

        <p>
          Nel simulatore analizzeremo questi concetti utilizzando esclusivamente
          crediti virtuali.
        </p>
      </div>
    </section>
  );
}
