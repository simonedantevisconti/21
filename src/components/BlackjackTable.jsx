import PlayingCard from "./PlayingCard";

import { evaluateHand } from "../utils/blackjack/hand";

import { formatCredits } from "../utils/blackjack/blackjackMath";

import "../styles/blackjack-table.css";

const OUTCOME_LABELS = {
  win: "Vittoria",
  loss: "Sconfitta",
  push: "Pareggio",
  blackjack: "Blackjack",
};

function getTableHandLabel(hand) {
  const evaluation = evaluateHand(hand.cards);

  if (evaluation.isBust) {
    return `Sballato (${evaluation.total})`;
  }

  if (evaluation.isBlackjack && !hand.fromSplit) {
    return "Blackjack";
  }

  return `${evaluation.isSoft ? "Soft" : "Hard"} ${evaluation.total}`;
}

export default function BlackjackTable({ game }) {
  const dealerHand = game.dealerRevealed ? evaluateHand(game.dealer) : null;

  return (
    <div className="blackjack-table">
      <div className="blackjack-table-dealer">
        <span className="blackjack-table-label">DEALER</span>

        <div className="blackjack-table-cards">
          {game.dealer.map((card, index) => (
            <PlayingCard
              key={card.instanceId}
              card={card}
              faceDown={index === 1 && !game.dealerRevealed}
              size="small"
            />
          ))}
        </div>

        <strong className="blackjack-table-total">
          {dealerHand ? dealerHand.total : "?"}
        </strong>
      </div>

      <div className="blackjack-table-brand">
        <strong>21</strong>

        <span>BLACKJACK TRAINER</span>

        <small>BLACKJACK PAYS 3:2</small>

        <small>DEALER STANDS ON SOFT 17</small>
      </div>

      <div className="blackjack-table-hands">
        {game.hands.map((hand, index) => (
          <article
            key={index}
            className={[
              "blackjack-table-hand",
              game.status === "playing" && index === game.activeHandIndex
                ? "active"
                : "",
              hand.outcome || "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span className="blackjack-table-label">
              {game.hands.length > 1 ? `MANO ${index + 1}` : "LA TUA MANO"}
            </span>

            <div className="blackjack-table-cards">
              {hand.cards.map((card) => (
                <PlayingCard
                  key={card.instanceId}
                  card={card}
                  size="small"
                  animated
                />
              ))}
            </div>

            <strong className="blackjack-table-total">
              {getTableHandLabel(hand)}
            </strong>

            <div className="blackjack-table-chip">
              {formatCredits(hand.bet)}
            </div>

            {hand.outcome && (
              <span className="blackjack-table-outcome">
                {OUTCOME_LABELS[hand.outcome]}
              </span>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
