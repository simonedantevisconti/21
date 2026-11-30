import PlayingCard from "./PlayingCard";

import { getCard } from "../data/cards";

import {
  getCountHistory,
  calculateRunningCount,
  formatCount,
} from "../utils/counting";

import "../styles/counting-example.css";

const EXAMPLE_CARDS = [
  getCard("4", "hearts"),
  getCard("king", "spades"),
  getCard("6", "diamonds"),
  getCard("8", "clubs"),
  getCard("ace", "hearts"),
  getCard("2", "spades"),
];

export default function CountingExample({ systemId }) {
  const history = getCountHistory(EXAMPLE_CARDS, systemId);

  const finalCount = calculateRunningCount(EXAMPLE_CARDS, systemId);

  return (
    <section className="counting-example">
      <h2>Esempio di conteggio</h2>

      <p>Osserva come cambia il conteggio dopo ogni carta, partendo da zero.</p>

      <div className="counting-example-list">
        {history.map((entry) => (
          <article className="counting-example-item" key={entry.position}>
            <span className="counting-example-position">{entry.position}</span>

            <PlayingCard card={entry.card} size="small" />

            <div className="counting-example-info">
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
            </div>

            <div className="counting-example-total">
              <span>Totale</span>

              <strong>{formatCount(entry.runningCount)}</strong>
            </div>
          </article>
        ))}
      </div>

      <div className="counting-example-final">
        <span>Conteggio finale</span>

        <strong>{formatCount(finalCount)}</strong>
      </div>
    </section>
  );
}
