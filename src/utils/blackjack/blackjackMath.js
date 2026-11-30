export function calculateProbability(favorableEvents, totalEvents) {
  if (
    !Number.isInteger(favorableEvents) ||
    !Number.isInteger(totalEvents) ||
    totalEvents <= 0 ||
    favorableEvents < 0 ||
    favorableEvents > totalEvents
  ) {
    throw new Error("Probabilità non valida.");
  }

  return favorableEvents / totalEvents;
}

export function calculateExpectedValue(outcomes) {
  if (!Array.isArray(outcomes) || outcomes.length === 0) {
    throw new Error("Esiti non validi.");
  }

  const valid = outcomes.every(
    (outcome) =>
      Number.isFinite(outcome.probability) &&
      Number.isFinite(outcome.profit) &&
      outcome.probability >= 0 &&
      outcome.probability <= 1,
  );

  if (!valid) {
    throw new Error("Esiti non validi.");
  }

  const totalProbability = outcomes.reduce(
    (total, outcome) => total + outcome.probability,
    0,
  );

  if (Math.abs(totalProbability - 1) > 0.000001) {
    throw new Error("La somma delle probabilità deve essere 1.");
  }

  return outcomes.reduce(
    (total, outcome) => total + outcome.probability * outcome.profit,
    0,
  );
}

export function calculateVariance(outcomes) {
  const expectedValue = calculateExpectedValue(outcomes);

  return outcomes.reduce(
    (total, outcome) =>
      total + outcome.probability * Math.pow(outcome.profit - expectedValue, 2),
    0,
  );
}

export function calculateStandardDeviation(outcomes) {
  return Math.sqrt(calculateVariance(outcomes));
}

export function calculateHouseEdge(expectedValue, initialBet) {
  if (
    !Number.isFinite(expectedValue) ||
    !Number.isFinite(initialBet) ||
    initialBet <= 0
  ) {
    throw new Error("Valori non validi.");
  }

  return -(expectedValue / initialBet) * 100;
}

export function calculateVirtualPayout(bet, outcome, blackjackPayout = 1.5) {
  if (
    !Number.isFinite(bet) ||
    bet <= 0 ||
    !Number.isFinite(blackjackPayout) ||
    blackjackPayout <= 0
  ) {
    throw new Error("Puntata non valida.");
  }

  switch (outcome) {
    case "win":
      return {
        bet,
        outcome,
        profit: bet,
        returned: bet * 2,
      };

    case "loss":
      return {
        bet,
        outcome,
        profit: -bet,
        returned: 0,
      };

    case "push":
      return {
        bet,
        outcome,
        profit: 0,
        returned: bet,
      };

    case "blackjack":
      return {
        bet,
        outcome,
        profit: bet * blackjackPayout,
        returned: bet * (1 + blackjackPayout),
      };

    case "surrender":
      return {
        bet,
        outcome,
        profit: -bet / 2,
        returned: bet / 2,
      };

    default:
      throw new Error("Esito non valido.");
  }
}

export function formatCredits(value) {
  return value.toLocaleString("it-IT", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}
