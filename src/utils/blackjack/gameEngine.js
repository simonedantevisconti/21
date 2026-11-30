import { createShuffledDeck } from "../deck.js";
import { evaluateHand } from "./hand.js";
import { calculateVirtualPayout } from "./blackjackMath.js";

export const INITIAL_CREDITS = 1000;
export const VIRTUAL_BET = 10;
export const SIMULATION_ROUNDS = 10;

export const TABLE_RULES = Object.freeze({
  deckCount: 6,
  dealerHitsSoft17: false,
  blackjackPayout: 1.5,
  maxHands: 4,
  doubleAfterSplit: true,
  splitAcesOneCard: true,
});

function createHand(cards, bet, fromSplit = false) {
  return {
    cards,
    bet,
    fromSplit,
    status: "playing",
    outcome: null,
    profit: null,
  };
}

function cloneGame(game) {
  return {
    ...game,
    shoe: [...game.shoe],
    dealer: [...game.dealer],
    observedCards: [...game.observedCards],
    hands: game.hands.map((hand) => ({
      ...hand,
      cards: [...hand.cards],
    })),
  };
}

function drawCard(game, visible = true) {
  if (game.shoe.length === 0) {
    throw new Error("Carte esaurite.");
  }

  const card = game.shoe.shift();

  if (visible) {
    game.observedCards.push(card);
  }

  return card;
}

function isNaturalBlackjack(hand) {
  return !hand.fromSplit && evaluateHand(hand.cards).isBlackjack;
}

export function createBlackjackGame(systemId = "hi-lo") {
  return {
    systemId,
    rules: TABLE_RULES,

    shoe: createShuffledDeck(TABLE_RULES.deckCount),

    observedCards: [],

    dealer: [],
    dealerRevealed: false,

    hands: [],
    activeHandIndex: 0,

    credits: INITIAL_CREDITS,

    roundNumber: 0,
    roundProfit: 0,

    status: "ready",
  };
}

function revealDealer(game) {
  if (!game.dealerRevealed) {
    game.observedCards.push(game.dealer[1]);
    game.dealerRevealed = true;
  }
}

function getOutcome(hand, dealerCards) {
  const player = evaluateHand(hand.cards);
  const dealer = evaluateHand(dealerCards);

  if (player.isBust) {
    return "loss";
  }

  if (dealer.isBlackjack) {
    return isNaturalBlackjack(hand) ? "push" : "loss";
  }

  if (isNaturalBlackjack(hand)) {
    return "blackjack";
  }

  if (dealer.isBust || player.total > dealer.total) {
    return "win";
  }

  if (player.total === dealer.total) {
    return "push";
  }

  return "loss";
}

function finishRound(game) {
  revealDealer(game);

  const mustPlayDealer = game.hands.some(
    (hand) => !evaluateHand(hand.cards).isBust && !isNaturalBlackjack(hand),
  );

  if (mustPlayDealer && !evaluateHand(game.dealer).isBlackjack) {
    while (true) {
      const dealer = evaluateHand(game.dealer);

      const mustHit =
        dealer.total < 17 ||
        (dealer.total === 17 && dealer.isSoft && game.rules.dealerHitsSoft17);

      if (!mustHit) break;

      game.dealer.push(drawCard(game));
    }
  }

  let roundProfit = 0;

  game.hands = game.hands.map((hand) => {
    const outcome = getOutcome(hand, game.dealer);

    const payout = calculateVirtualPayout(
      hand.bet,
      outcome,
      game.rules.blackjackPayout,
    );

    game.credits += payout.returned;
    roundProfit += payout.profit;

    return {
      ...hand,
      status: "finished",
      outcome,
      profit: payout.profit,
    };
  });

  game.roundProfit = roundProfit;
  game.status = "finished";

  return game;
}

export function startBlackjackRound(previous) {
  if (
    !["ready", "finished"].includes(previous.status) ||
    previous.roundNumber >= SIMULATION_ROUNDS ||
    previous.credits < VIRTUAL_BET
  ) {
    return previous;
  }

  const game = cloneGame(previous);

  // Mescolamento tra le mani, mai durante una mano.
  // La verifica del conteggio riparte da zero.

  if (game.shoe.length < 104) {
    game.shoe = createShuffledDeck(game.rules.deckCount);

    game.observedCards = [];
  }

  game.dealer = [];
  game.dealerRevealed = false;

  game.hands = [];
  game.activeHandIndex = 0;
  game.roundProfit = 0;
  game.roundNumber++;
  game.credits -= VIRTUAL_BET;

  const playerCards = [];

  playerCards.push(drawCard(game));
  game.dealer.push(drawCard(game));

  playerCards.push(drawCard(game));
  game.dealer.push(drawCard(game, false));

  game.hands.push(createHand(playerCards, VIRTUAL_BET));

  game.status = "playing";

  if (
    evaluateHand(game.dealer).isBlackjack ||
    isNaturalBlackjack(game.hands[0])
  ) {
    return finishRound(game);
  }

  return game;
}

export function getAvailableActions(game) {
  if (game.status !== "playing") {
    return [];
  }

  const hand = game.hands[game.activeHandIndex];

  if (!hand || hand.status !== "playing") {
    return [];
  }

  const evaluation = evaluateHand(hand.cards);

  if (evaluation.isBust || evaluation.total === 21) {
    return [];
  }

  const actions = ["hit", "stand"];

  if (
    hand.cards.length === 2 &&
    game.credits >= hand.bet &&
    (!hand.fromSplit || game.rules.doubleAfterSplit)
  ) {
    actions.push("double");
  }

  if (
    evaluation.isPair &&
    game.hands.length < game.rules.maxHands &&
    game.credits >= hand.bet
  ) {
    actions.push("split");
  }

  return actions;
}

function advanceHand(game) {
  const nextIndex = game.hands.findIndex(
    (hand, index) => index > game.activeHandIndex && hand.status === "playing",
  );

  if (nextIndex !== -1) {
    game.activeHandIndex = nextIndex;

    const nextHand = game.hands[nextIndex];

    if (evaluateHand(nextHand.cards).total >= 21) {
      nextHand.status = "finished";

      return advanceHand(game);
    }

    return game;
  }

  return finishRound(game);
}

export function performBlackjackAction(previous, action) {
  if (!getAvailableActions(previous).includes(action)) {
    return previous;
  }

  const game = cloneGame(previous);

  const index = game.activeHandIndex;
  const hand = game.hands[index];

  if (action === "hit") {
    hand.cards.push(drawCard(game));

    const evaluation = evaluateHand(hand.cards);

    if (evaluation.total >= 21) {
      hand.status = "finished";
      return advanceHand(game);
    }

    return game;
  }

  if (action === "stand") {
    hand.status = "finished";
    return advanceHand(game);
  }

  if (action === "double") {
    game.credits -= hand.bet;

    hand.bet *= 2;

    hand.cards.push(drawCard(game));
    hand.status = "finished";

    return advanceHand(game);
  }

  if (action === "split") {
    game.credits -= hand.bet;

    const first = createHand([hand.cards[0], drawCard(game)], hand.bet, true);

    const second = createHand([hand.cards[1], drawCard(game)], hand.bet, true);

    const splitAces = hand.cards[0].rank === "ace";

    if (splitAces && game.rules.splitAcesOneCard) {
      first.status = "finished";
      second.status = "finished";
    }

    if (evaluateHand(first.cards).total >= 21) {
      first.status = "finished";
    }

    if (evaluateHand(second.cards).total >= 21) {
      second.status = "finished";
    }

    game.hands.splice(index, 1, first, second);

    if (first.status === "finished") {
      return advanceHand(game);
    }

    return game;
  }

  return previous;
}
