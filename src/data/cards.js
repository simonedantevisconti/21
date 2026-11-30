export const SUITS = [
  {
    id: "clubs",
    name: "Fiori",
    symbol: "♣",
    color: "black",
  },
  {
    id: "diamonds",
    name: "Quadri",
    symbol: "♦",
    color: "red",
  },
  {
    id: "hearts",
    name: "Cuori",
    symbol: "♥",
    color: "red",
  },
  {
    id: "spades",
    name: "Picche",
    symbol: "♠",
    color: "black",
  },
];

export const RANKS = [
  { id: "2", label: "2", name: "Due" },
  { id: "3", label: "3", name: "Tre" },
  { id: "4", label: "4", name: "Quattro" },
  { id: "5", label: "5", name: "Cinque" },
  { id: "6", label: "6", name: "Sei" },
  { id: "7", label: "7", name: "Sette" },
  { id: "8", label: "8", name: "Otto" },
  { id: "9", label: "9", name: "Nove" },
  { id: "10", label: "10", name: "Dieci" },
  { id: "jack", label: "J", name: "Fante" },
  { id: "queen", label: "Q", name: "Regina" },
  { id: "king", label: "K", name: "Re" },
  { id: "ace", label: "A", name: "Asso" },
];

export const CARD_BACK = "/retro-card.png";

export const CARDS = SUITS.flatMap((suit) =>
  RANKS.map((rank) => ({
    id: `${rank.id}-${suit.id}`,

    rank: rank.id,
    rankLabel: rank.label,
    rankName: rank.name,

    suit: suit.id,
    suitName: suit.name,
    symbol: suit.symbol,
    color: suit.color,

    name: `${rank.name} di ${suit.name}`,

    image: `/${suit.id}/${encodeURIComponent(`${rank.id} of ${suit.id}.svg`)}`,
  })),
);

export function getCard(rank, suit) {
  return CARDS.find((card) => card.rank === rank && card.suit === suit);
}
