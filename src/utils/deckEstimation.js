export const CARDS_PER_DECK = 52;

export const ESTIMATION_QUESTION_COUNT = 10;

export const ESTIMATION_MIN_ACCURACY = 90;

export function getRemainingDecks(remainingCards) {
  if (!Number.isInteger(remainingCards) || remainingCards < 0) {
    throw new Error("Quantità di carte non valida.");
  }

  return remainingCards / CARDS_PER_DECK;
}

export function formatDecks(value) {
  return value.toLocaleString("it-IT", {
    maximumFractionDigits: 2,
  });
}

function shuffle(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export function createEstimationQuestions(
  questionCount = ESTIMATION_QUESTION_COUNT,
  initialDecks = 6,
) {
  if (!Number.isInteger(initialDecks) || initialDecks < 2 || initialDecks > 8) {
    throw new Error("Numero di mazzi non valido.");
  }

  // Possibili quantità a intervalli
  // di mezzo mazzo.

  const possibleValues = Array.from(
    { length: initialDecks * 2 },
    (_, index) => (index + 1) / 2,
  );

  // Escludiamo il contenitore completamente
  // pieno dalle risposte corrette.

  const targetValues = possibleValues.filter((value) => value < initialDecks);

  if (
    !Number.isInteger(questionCount) ||
    questionCount < 1 ||
    questionCount > targetValues.length
  ) {
    throw new Error("Numero di domande non valido.");
  }

  const selectedValues = shuffle(targetValues).slice(0, questionCount);

  return selectedValues.map((remainingDecks, index) => {
    const wrongOptions = shuffle(
      possibleValues.filter((value) => value !== remainingDecks),
    ).slice(0, 3);

    const options = shuffle([remainingDecks, ...wrongOptions]).sort(
      (a, b) => a - b,
    );

    return {
      id: index + 1,

      initialDecks,

      initialCards: initialDecks * CARDS_PER_DECK,

      remainingCards: remainingDecks * CARDS_PER_DECK,

      correctAnswer: remainingDecks,

      options,
    };
  });
}

export function evaluateEstimation(question, answer) {
  return {
    questionId: question.id,

    initialDecks: question.initialDecks,

    remainingCards: question.remainingCards,

    userAnswer: answer,

    correctAnswer: question.correctAnswer,

    isCorrect: answer === question.correctAnswer,

    difference: Math.abs(answer - question.correctAnswer),
  };
}

export function getEstimationResult(answers) {
  const total = answers.length;

  const correct = answers.filter((answer) => answer.isCorrect).length;

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    type: "deck-estimation",

    total,

    correct,

    incorrect: total - correct,

    accuracy,

    passed:
      total === ESTIMATION_QUESTION_COUNT &&
      accuracy >= ESTIMATION_MIN_ACCURACY,

    history: answers,
  };
}
