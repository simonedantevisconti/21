import PlayingCard from "./PlayingCard";
import CountingExample from "./CountingExample";
import DeckShoe from "./DeckShoe";
import TrueCountTheory from "./TrueCountTheory";
import AceSideCountTheory from "./AceSideCountTheory";
import BlackjackTheory from "./BlackjackTheory";
import ProbabilityTheory from "./ProbabilityTheory";

import { RANKS, getCard } from "../data/cards";

import { getCountingSystem } from "../data/countingSystems";

import { getCountingTheory } from "../data/theory";

import { formatCount } from "../utils/counting";

import "../styles/counting-theory.css";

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

      <BlackjackTheory />

      <ProbabilityTheory />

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
