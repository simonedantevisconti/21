import { PROBABILITY_QUESTIONS } from "../../data/probabilityQuestions.js";

export const PROBABILITY_QUESTION_COUNT = 15;

export const PROBABILITY_MIN_ACCURACY = 90;

function shuffle(items) {
  const values = [...items];

  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [values[i], values[j]] = [values[j], values[i]];
  }

  return values;
}

export function createProbabilityQuestions(
  questionCount = PROBABILITY_QUESTION_COUNT,
) {
  if (
    !Number.isInteger(questionCount) ||
    questionCount < 1 ||
    questionCount > PROBABILITY_QUESTIONS.length
  ) {
    throw new Error("Numero di domande non valido.");
  }

  return shuffle(PROBABILITY_QUESTIONS)
    .slice(0, questionCount)
    .map((question) => ({
      ...question,
      options: shuffle(question.options),
      cards: [],
    }));
}

export function evaluateProbabilityAnswer(question, answer) {
  if (!question.options.includes(answer)) {
    throw new Error("Risposta non valida.");
  }

  return {
    questionId: question.id,
    question: question.question,
    userAnswer: answer,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation,
    cards: [],
    isCorrect: answer === question.correctAnswer,
  };
}

export function getProbabilityQuizResult(answers) {
  const total = answers.length;

  const correct = answers.filter((entry) => entry.isCorrect === true).length;

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    type: "betting-theory",
    total,
    correct,
    incorrect: total - correct,
    accuracy,
    passed:
      total === PROBABILITY_QUESTION_COUNT &&
      correct / total >= PROBABILITY_MIN_ACCURACY / 100,
    history: answers,
  };
}
