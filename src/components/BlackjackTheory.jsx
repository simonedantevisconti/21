import PlayingCard from "./PlayingCard";

import { getCard } from "../data/cards";

import { evaluateHand, getHandLabel } from "../utils/blackjack/hand";

import { BLACKJACK_ACTIONS } from "../utils/blackjack/blackjackRules";

import "../styles/blackjack-theory.css";

const EXAMPLES = [
  {
    id: "soft",
    cards: [getCard("ace", "spades"), getCard("7", "hearts")],
    description: "L'asso vale 11 senza superare 21.",
  },
  {
    id: "hard",
    cards: [
      getCard("ace", "spades"),
      getCard("7", "hearts"),
      getCard("9", "clubs"),
    ],
    description: "L'asso vale 1 per evitare lo sballo.",
  },
  {
    id: "blackjack",
    cards: [getCard("ace", "hearts"), getCard("king", "clubs")],
    description: "Blackjack naturale con due carte.",
  },
  {
    id: "bust",
    cards: [
      getCard("king", "spades"),
      getCard("8", "hearts"),
      getCard("5", "diamonds"),
    ],
    description: "Il totale supera 21.",
  },
];

export default function BlackjackTheory() {
  return (
    <section className="theory-section blackjack-theory">
      <h2>Regole del blackjack</h2>

      <div className="theory-note">
        <p>
          L'obiettivo del blackjack è ottenere una mano che batta quella del
          banco senza superare 21.
        </p>

        <p>
          Il valore della mano nel gioco è diverso dal valore utilizzato nei
          sistemi di conteggio.
        </p>
      </div>

      <h3>Valori delle carte</h3>

      <div className="blackjack-value-grid">
        <article>
          <strong>2–10</strong>

          <span>Valore nominale</span>
        </article>

        <article>
          <strong>J, Q, K</strong>

          <span>Valore 10</span>
        </article>

        <article>
          <strong>A</strong>

          <span>Valore 1 oppure 11</span>
        </article>
      </div>

      <h3>Tipologie di mano</h3>

      <div className="blackjack-hand-examples">
        {EXAMPLES.map((example) => {
          const hand = evaluateHand(example.cards);

          return (
            <article key={example.id}>
              <div className="blackjack-example-cards">
                {example.cards.map((card) => (
                  <PlayingCard key={card.id} card={card} size="small" />
                ))}
              </div>

              <strong
                className={
                  hand.isBust ? "negative" : hand.isBlackjack ? "positive" : ""
                }
              >
                {getHandLabel(example.cards)}
              </strong>

              <p>{example.description}</p>
            </article>
          );
        })}
      </div>

      <h3>Le azioni del giocatore</h3>

      <div className="blackjack-actions-theory">
        {BLACKJACK_ACTIONS.map((action) => (
          <article key={action.id}>
            <strong>{action.name}</strong>

            <span>{action.translation}</span>

            <p>{action.description}</p>
          </article>
        ))}
      </div>

      <h3>Le regole del banco</h3>

      <div className="theory-note">
        <p>
          Il banco segue regole prestabilite e generalmente pesca fino a
          raggiungere almeno 17.
        </p>

        <p>S17: il banco si ferma anche con Soft 17.</p>

        <p>H17: il banco pesca anche con Soft 17.</p>

        <p>
          La configurazione delle regole modifica le caratteristiche matematiche
          del gioco.
        </p>
      </div>

      <h3>Risultati della mano</h3>

      <div className="blackjack-actions-theory">
        <article>
          <strong>Win</strong>
          <p>Vittoria della mano.</p>
        </article>

        <article>
          <strong>Loss</strong>
          <p>Sconfitta della mano.</p>
        </article>

        <article>
          <strong>Push</strong>
          <p>Pareggio secondo le regole del tavolo.</p>
        </article>

        <article>
          <strong>Bust</strong>
          <p>Mano con valore superiore a 21.</p>
        </article>

        <article>
          <strong>Blackjack</strong>
          <p>Asso e carta di valore 10 nelle due carte iniziali.</p>
        </article>
      </div>

      <div className="theory-note">
        <p>
          Il blackjack presenta una componente di casualità. La conoscenza delle
          regole non garantisce una vincita.
        </p>

        <p>
          Nel nostro simulatore saranno utilizzati esclusivamente crediti
          virtuali.
        </p>
      </div>
    </section>
  );
}
