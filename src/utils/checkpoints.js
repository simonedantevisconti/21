export function createCheckpoints(cardCount) {
  if (!Number.isInteger(cardCount) || cardCount < 1) {
    throw new Error("Numero di carte non valido.");
  }

  const checkpointCount = Math.floor(cardCount / 52) * 2;

  if (checkpointCount === 0) {
    return [];
  }

  const checkpoints = [];

  const segmentSize = cardCount / (checkpointCount + 1);

  for (let i = 1; i <= checkpointCount; i++) {
    const center = Math.round(segmentSize * i);

    const variation = Math.max(1, Math.floor(segmentSize * 0.2));

    const offset = Math.floor(Math.random() * (variation * 2 + 1)) - variation;

    const position = Math.max(1, Math.min(cardCount - 1, center + offset));

    checkpoints.push(position);
  }

  return [...new Set(checkpoints)].sort((a, b) => a - b);
}

export function isCheckpoint(checkpoints, position) {
  return checkpoints.includes(position);
}

export function getCheckpointStatistics(answers) {
  const correctAnswers = answers.filter((answer) => answer.isCorrect).length;

  return {
    total: answers.length,
    correct: correctAnswers,
    incorrect: answers.length - correctAnswers,

    allCorrect: answers.length > 0 && correctAnswers === answers.length,

    accuracy:
      answers.length > 0
        ? Math.round((correctAnswers / answers.length) * 100)
        : 0,
  };
}
