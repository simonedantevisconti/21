export function getBlackjackCardValue(card) {
  if (!card) {
    throw new Error("Carta non valida.");
  }

  if (card.rank === "ace") {
    return 11;
  }

  if (["jack", "queen", "king"].includes(card.rank)) {
    return 10;
  }

  const value = Number(card.rank);

  if (!Number.isInteger(value) || value < 2 || value > 10) {
    throw new Error("Valore carta non valido.");
  }

  return value;
}

export function evaluateHand(cards) {
  if (!Array.isArray(cards)) {
    throw new Error("Mano non valida.");
  }

  let total = 0;
  let aces = 0;

  for (const card of cards) {
    total += getBlackjackCardValue(card);

    if (card.rank === "ace") {
      aces++;
    }
  }

  let softAces = aces;

  while (total > 21 && softAces > 0) {
    total -= 10;
    softAces--;
  }

  const isSoft = softAces > 0;

  const isBust = total > 21;

  const isBlackjack = cards.length === 2 && total === 21;

  const isPair = cards.length === 2 && cards[0].rank === cards[1].rank;

  return {
    total,
    cardCount: cards.length,
    aces,
    softAces,
    isSoft,
    isHard: cards.length > 0 && !isSoft,
    isBust,
    isBlackjack,
    isPair,
    isTwentyOne: total === 21,
  };
}

export function getHandLabel(cards) {
  const hand = evaluateHand(cards);

  if (cards.length === 0) {
    return "Mano vuota";
  }

  if (hand.isBust) {
    return `Sballato (${hand.total})`;
  }

  if (hand.isBlackjack) {
    return "Blackjack";
  }

  return `${hand.isSoft ? "Soft" : "Hard"} ${hand.total}`;
}
