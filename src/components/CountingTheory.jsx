import PlayingCard from "./PlayingCard";
import CountingExample from "./CountingExample";
import DeckShoe from "./DeckShoe";
import TrueCountTheory from "./TrueCountTheory";
import AceSideCountTheory from "./AceSideCountTheory";

import { RANKS, getCard } from "../data/cards";

import { getCountingSystem } from "../data/countingSystems";

import { getCountingTheory } from "../data/theory";

import { formatCount } from "../utils/counting";

import "../styles/counting-theory.css";

const METHOD_DETAILS = {
  "hi-lo": {
    "memory": "Tre gruppi: 2–6 positivi, 7–9 neutri, 10–A negativi. L'asso è già incluso nel conteggio principale.",
    "example": "2, 4, 6, 7, K, A: +1 +1 +1 +0 −1 −1 = +1. Con 2 mazzi rimanenti, TC = +0,5.",
    "interpretation": "Il conteggio positivo indica che sono state osservate relativamente più carte con peso positivo. Non indica quante figure o assi restano esattamente.",
    "error": "Non attribuire valore zero all'asso o al 2: sono le differenze fondamentali rispetto a Hi-Opt I."
  },
  "hi-opt-1": {
    "memory": "3–6 valgono +1; 2, 7–9 e A valgono zero; 10 e figure valgono −1. Gli assi si possono registrare separatamente.",
    "example": "2, 4, 6, 7, K, A: 0 +1 +1 +0 −1 +0 = +1. Con 2 mazzi rimanenti, TC = +0,5; è stato osservato anche un asso.",
    "interpretation": "Il conteggio principale non registra direttamente gli assi. In un modello con due mazzi rimanenti ci si attendono in media otto assi; il confronto con quelli effettivamente non osservati descrive la composizione.",
    "error": "Non trasferire il valore dell'asso nel Running Count. Il conteggio separato non è una correzione universale del TC."
  },
  "hi-opt-2": {
    "memory": "2, 3, 6, 7 valgono +1; 4 e 5 valgono +2; 8, 9 e A valgono zero; 10 e figure valgono −2.",
    "example": "2, 4, 6, 7, K, A: +1 +2 +1 +1 −2 +0 = +3. Con 2 mazzi rimanenti, TC = +1,5; è stato osservato un asso.",
    "interpretation": "I pesi multipli producono una scala diversa da Hi-Lo e Hi-Opt I. La frequenza degli assi rimane un'informazione separata; un TC di +2 non equivale automaticamente a quello degli altri sistemi.",
    "error": "Ricorda che il 6 vale +1 e non +2, mentre il 7 è positivo. Non confondere gli assi con le figure."
  },
  "zen-count": {
    "memory": "2, 3, 7 valgono +1; 4, 5, 6 valgono +2; 8 e 9 valgono zero; A vale −1; 10 e figure valgono −2.",
    "example": "2, 4, 6, 7, K, A: +1 +2 +2 +1 −2 −1 = +3. Con 2 mazzi rimanenti, il TC per mazzo usato nell'app è +1,5.",
    "interpretation": "L'asso è già incluso con un peso diverso dalle figure. Esistono convenzioni di normalizzazione differenti; nell'app usiamo sempre il conteggio per mazzo e non mescoliamo scale diverse.",
    "error": "Il 6 vale +2, a differenza di Hi-Opt II. L'asso vale −1, non zero o −2."
  }
};

const VALUE_ORDER = [2, 1, 0, -1, -2];

function getValueLabel(value) {
  if (value > 0) return "Carte positive";
  if (value < 0) return "Carte negative";

  return "Carte neutre";
}

function getValueClass(value) {
  if (value > 0) return "positive";
  if (value < 0) return "negative";

  return "neutral";
}

export default function CountingTheory({ systemId, onStart }) {
  const system = getCountingSystem(systemId);
  const theory = getCountingTheory(systemId);

  if (!system || !theory) {
    return <p>Sistema non disponibile.</p>;
  }

  const groups = VALUE_ORDER.map((value) => ({
    value,

    cards: RANKS.filter((rank) => system.values[rank.id] === value).map(
      (rank) => getCard(rank.id, "spades"),
    ),
  })).filter((group) => group.cards.length > 0);

  return (
    <div className="counting-theory">
      <section className="theory-section">
        <h2>Come funziona</h2>

        <p>{theory.introduction}</p>

        <div className="theory-info-grid">
          <article>
            <span>Difficoltà</span>

            <strong>{theory.difficulty}</strong>
          </article>

          <article>
            <span>Tipo di sistema</span>

            <strong>
              {theory.level === 1 ? "Livello singolo" : "Multilivello"}
            </strong>
          </article>

          <article>
            <span>Bilanciamento</span>

            <strong>Bilanciato</strong>
          </article>

          <article>
            <span>Conteggio iniziale</span>

            <strong>0</strong>
          </article>
        </div>
      </section>

      <section className="theory-section">
        <h2>Valori delle carte</h2>

        <p>Il seme non modifica il valore della carta nel conteggio.</p>

        <div className="theory-groups">
          {groups.map((group) => (
            <article
              key={group.value}
              className={[
                "theory-group",
                `theory-group--${getValueClass(group.value)}`,
              ].join(" ")}
            >
              <div className="theory-group-header">
                <h3>{getValueLabel(group.value)}</h3>

                <strong>{formatCount(group.value)}</strong>
              </div>

              <div className="theory-group-cards">
                {group.cards.map((card) => (
                  <div className="theory-card" key={card.id}>
                    <PlayingCard card={card} size="small" />

                    <span>{card.rankLabel}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="theory-section">
        <h2>Regole da ricordare</h2>

        <ol className="theory-rules">
          {theory.rules.map((rule, index) => (
            <li key={rule}>
              <span>{index + 1}</span>

              <p>{rule}</p>
            </li>
          ))}
        </ol>
      </section>

      <CountingExample systemId={systemId} />

      <section className="theory-section">
        <h2>Running Count</h2>

        <div className="theory-note">
          <p>
            Il Running Count è la somma progressiva dei valori delle carte
            visualizzate.
          </p>

          <p>Può essere positivo, negativo oppure uguale a zero.</p>

          <p>
            In un sistema bilanciato, contando tutte le carte di un mazzo
            completo, il risultato finale è sempre zero.
          </p>
        </div>
      </section>

      <section className="theory-section">
        <h2>Stima dei mazzi rimanenti</h2>

        <div className="theory-note">
          <p>
            Durante una partita, le carte non ancora distribuite rappresentano
            una parte del mazzo o dei mazzi iniziali.
          </p>

          <p>
            Stimare questa quantità significa esprimerla in mazzi equivalenti,
            considerando 52 carte per ogni mazzo.
          </p>

          <p>
            Questa informazione sarà necessaria per comprendere il True Count.
          </p>
        </div>

        <DeckShoe initialDecks={6} remainingCards={156} />

        <div className="theory-info-grid">
          <article>
            <span>Mazzi iniziali</span>

            <strong>6</strong>
          </article>

          <article>
            <span>Carte iniziali</span>

            <strong>312</strong>
          </article>

          <article>
            <span>Carte rimanenti</span>

            <strong>156</strong>
          </article>

          <article>
            <span>Mazzi rimanenti</span>

            <strong>3</strong>
          </article>
        </div>

        <div className="theory-note">
          <p>Mazzi rimanenti = carte rimanenti / 52.</p>

          <p>Nell'esempio illustrato: 156 / 52 = 3 mazzi.</p>

          <p>
            L'esercizio del livello 11 utilizza una rappresentazione grafica
            semplificata per allenare questa capacità.
          </p>
        </div>
      </section>

      <TrueCountTheory systemId={systemId} />

      <AceSideCountTheory systemId={systemId} />

      <section className="theory-section">
        <h2>Applicazione del metodo: {system.name}</h2>

        <div className="theory-note">
          <h3>Memorizzazione</h3>
          <p>{METHOD_DETAILS[systemId].memory}</p>
          <h3>Esempio specifico</h3>
          <p>{METHOD_DETAILS[systemId].example}</p>
          <h3>Interpretazione del conteggio</h3>
          <p>{METHOD_DETAILS[systemId].interpretation}</p>
          <h3>Errore da evitare</h3>
          <p>{METHOD_DETAILS[systemId].error}</p>
        </div>
      </section>

      <section className="theory-section">
        <h2>Puntate virtuali, valore atteso e rischio</h2>

        <div className="theory-note">
          <p>
            Il conteggio descrive la composizione delle carte, non determina
            direttamente la probabilità di vincere una mano. Non esiste una
            conversione universale da True Count a vantaggio matematico.
          </p>
          <p>
            Il valore atteso dipende dalle probabilità dei diversi esiti,
            dalle regole e dai pagamenti. In un modello ipotetico con due
            esiti equipagati, probabilità di vittoria del 48% e perdita del
            52%, una posta virtuale fissa di 10 crediti ha valore atteso
            pari a 0,48 × 10 − 0,52 × 10 = −0,4 crediti.
          </p>
          <p>
            Una posta più grande aumenta l'esposizione alle perdite senza
            cambiare la probabilità degli esiti. Anche un valore atteso
            positivo non garantisce un guadagno. Gli esempi sono didattici,
            non stime di un tavolo reale né indicazioni di puntata.
          </p>
        </div>
      </section>

      <section className="theory-section">
        <h2>Consigli per allenarti</h2>

        <div className="theory-tips">
          {theory.tips.map((tip) => (
            <article key={tip}>
              <span>✓</span>

              <p>{tip}</p>
            </article>
          ))}
        </div>
      </section>

      <button
        type="button"
        className="btn btn-primary theory-start"
        onClick={onStart}
      >
        Inizia il percorso
      </button>
    </div>
  );
}
