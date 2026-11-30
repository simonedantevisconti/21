export const DEFAULT_BLACKJACK_RULES = Object.freeze({
  deckCount: 6,

  dealerHitsSoft17: false,

  blackjackPayout: 1.5,

  doubleAfterSplit: true,

  allowDouble: true,

  allowSplit: true,

  allowSurrender: false,

  allowInsurance: true,

  maxHands: 4,

  splitAcesOneCard: true,
});

export const BLACKJACK_ACTIONS = [
  {
    id: "hit",
    name: "Hit",
    translation: "Carta",
    description: "Richiede un'altra carta.",
  },
  {
    id: "stand",
    name: "Stand",
    translation: "Stai",
    description: "Termina il proprio turno senza ricevere altre carte.",
  },
  {
    id: "double",
    name: "Double",
    translation: "Raddoppio",
    description:
      "Raddoppia la puntata iniziale e riceve una sola carta aggiuntiva.",
  },
  {
    id: "split",
    name: "Split",
    translation: "Divisione",
    description:
      "Divide una coppia consentita dalle regole in due mani separate.",
  },
  {
    id: "surrender",
    name: "Surrender",
    translation: "Resa",
    description:
      "Abbandona la mano recuperando metà della puntata, quando consentito.",
  },
  {
    id: "insurance",
    name: "Insurance",
    translation: "Assicurazione",
    description:
      "Puntata separata sull'eventuale blackjack del banco quando mostra un asso.",
  },
];

export function getBlackjackAction(actionId) {
  return BLACKJACK_ACTIONS.find((action) => action.id === actionId);
}
