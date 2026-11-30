import PlayingCard from "./PlayingCard";

import { getCard } from "../data/cards";

import "../styles/ace-side-count-theory.css";

const ACES = [
  getCard("ace", "hearts"),
  getCard("ace", "diamonds"),
  getCard("ace", "clubs"),
  getCard("ace", "spades"),
];

export default function AceSideCountTheory({ systemId }) {
  const usesSideCount = systemId === "hi-opt-1" || systemId === "hi-opt-2";

  if (!usesSideCount) {
    return null;
  }

  return (
    <section className="theory-section ace-side-count">
      <h2>Ace Side Count</h2>

      <div className="ace-side-count-cards">
        {ACES.map((card) => (
          <PlayingCard key={card.id} card={card} size="small" />
        ))}
      </div>

      <div className="theory-note">
        <h3>Conteggio separato degli assi</h3>

        <p>
          Nei sistemi Hi-Opt I e Hi-Opt II l'asso ha valore zero nel Running
          Count principale.
        </p>

        <p>
          Il conteggio separato degli assi è una registrazione indipendente del
          numero di assi osservati.
        </p>

        <p>Un mazzo completo contiene quattro assi.</p>

        <p>
          Tenere distinti i due conteggi permette di descrivere con maggiore
          dettaglio la composizione delle carte.
        </p>
      </div>

      <div className="theory-info-grid">
        <article>
          <span>Mazzi iniziali</span>

          <strong>6</strong>
        </article>

        <article>
          <span>Assi iniziali</span>

          <strong>24</strong>
        </article>

        <article>
          <span>Assi osservati</span>

          <strong>10</strong>
        </article>

        <article>
          <span>Assi non osservati</span>

          <strong>14</strong>
        </article>
      </div>

      <div className="theory-note">
        <h3>Due informazioni distinte</h3>

        <p>
          Il Running Count e il conteggio degli assi non sono la stessa cosa.
        </p>

        <p>
          Nel nostro esempio, sottraendo i dieci assi osservati dai ventiquattro
          iniziali, rimangono quattordici assi non osservati.
        </p>

        <p>
          Questo calcolo presuppone che tutte le carte rimosse siano state
          osservate.
        </p>

        <p>Il conteggio degli assi non garantisce l'esito di una mano.</p>
      </div>
    </section>
  );
}
