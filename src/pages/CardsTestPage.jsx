import { CARDS, SUITS } from "../data/cards";
import PlayingCard from "../components/PlayingCard";

import "../styles/cards-test.css";

export default function CardsTestPage() {
  return (
    <div className="cards-test container">
      <h1>Test delle carte</h1>

      <p>Carte disponibili: {CARDS.length}</p>

      <section className="cards-test-section">
        <h2>Dorso</h2>

        <PlayingCard faceDown size="large" />
      </section>

      {SUITS.map((suit) => (
        <section key={suit.id} className="cards-test-section">
          <h2>
            {suit.symbol} {suit.name}
          </h2>

          <div className="cards-test-grid">
            {CARDS.filter((card) => card.suit === suit.id).map((card) => (
              <div key={card.id} className="cards-test-item">
                <PlayingCard card={card} size="small" />

                <span>{card.rankLabel}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
