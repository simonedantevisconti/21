export const TRUE_COUNT_QUESTION_COUNT = 10;

export const TRUE_COUNT_MIN_ACCURACY = 90;

export function calculateTrueCount(runningCount, remainingDecks) {
  if (
    !Number.isFinite(runningCount) ||
    !Number.isFinite(remainingDecks) ||
    remainingDecks <= 0
  ) {
    throw new Error("Valori non validi per il True Count.");
  }

  return runningCount / remainingDecks;
}

function shuffle(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export function createTrueCountQuestions(
  questionCount = TRUE_COUNT_QUESTION_COUNT,
) {
  const remainingDeckValues = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5];

  const possibleQuestions = [];

  for (const remainingDecks of remainingDeckValues) {
    for (let trueCount = -6; trueCount <= 6; trueCount++) {
      const runningCount = trueCount * remainingDecks;

      if (!Number.isInteger(runningCount) || Math.abs(runningCount) > 24) {
        continue;
      }

      possibleQuestions.push({
        initialDecks: 6,

        remainingDecks,

        remainingCards: remainingDecks * 52,

        runningCount,

        correctAnswer: trueCount,
      });
    }
  }

  if (
    !Number.isInteger(questionCount) ||
    questionCount < 1 ||
    questionCount > possibleQuestions.length
  ) {
    throw new Error("Numero di domande non valido.");
  }

  return shuffle(possibleQuestions)
    .slice(0, questionCount)
    .map((question, index) => {
      const correct = question.correctAnswer;

      const possibleOptions = [
        correct - 2,
        correct - 1,
        correct + 1,
        correct + 2,
        -correct,
        question.runningCount,
        0,
      ];

      const wrongOptions = [...new Set(possibleOptions)].filter(
        (value) => value !== correct,
      );

      const options = [correct, ...shuffle(wrongOptions).slice(0, 3)].sort(
        (a, b) => a - b,
      );

      return {
        ...question,

        id: index + 1,

        options,
      };
    });
}

export function evaluateTrueCount(question, answer) {
  const correctAnswer = calculateTrueCount(
    question.runningCount,
    question.remainingDecks,
  );

  return {
    questionId: question.id,

    runningCount: question.runningCount,

    remainingDecks: question.remainingDecks,

    remainingCards: question.remainingCards,

    userAnswer: answer,

    correctAnswer,

    isCorrect: answer === correctAnswer,

    difference: Math.abs(answer - correctAnswer),
  };
}

export function getTrueCountResult(answers) {
  const total = answers.length;

  const correct = answers.filter((answer) => answer.isCorrect === true).length;

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    type: "true-count",

    total,

    correct,

    incorrect: total - correct,

    accuracy,

    passed:
      total === TRUE_COUNT_QUESTION_COUNT &&
      accuracy >= TRUE_COUNT_MIN_ACCURACY,

    history: answers,
  };
}
