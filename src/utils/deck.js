import { CARDS } from "../data/cards.js";

export const AVAILABLE_DECK_COUNTS = [1, 2, 3, 4, 5, 6, 7, 8];

export function createDeck(deckCount = 1) {
  if (
    !Number.isInteger(deckCount) ||
    !AVAILABLE_DECK_COUNTS.includes(deckCount)
  ) {
    throw new Error("Numero di mazzi non valido.");
  }

  return Array.from({ length: deckCount }, (_, deckIndex) =>
    CARDS.map((card) => ({
      ...card,
      deckIndex: deckIndex + 1,
      instanceId: `${card.id}-${deckIndex + 1}`,
    })),
  ).flat();
}

export function shuffleDeck(deck) {
  const shuffled = [...deck];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export function createShuffledDeck(deckCount = 1) {
  return shuffleDeck(createDeck(deckCount));
}

export function drawCards(deck, amount) {
  if (!Number.isInteger(amount) || amount < 1 || amount > deck.length) {
    throw new Error("Quantità di carte non valida.");
  }

  return {
    drawnCards: deck.slice(0, amount),
    remainingCards: deck.slice(amount),
  };
}

export function createTrainingSequence(cardCount = 10, deckCount = 1) {
  const deck = createShuffledDeck(deckCount);

  const { drawnCards } = drawCards(deck, cardCount);

  return drawnCards;
}
