import { BLACKJACK_QUESTIONS } from "../../data/blackjackQuestions.js";

import { getCard, SUITS } from "../../data/cards.js";

export const BLACKJACK_QUESTION_COUNT = 15;

export const BLACKJACK_MIN_ACCURACY = 90;

function shuffle(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export function createBlackjackQuestions(
  questionCount = BLACKJACK_QUESTION_COUNT,
) {
  if (
    !Number.isInteger(questionCount) ||
    questionCount < 1 ||
    questionCount > BLACKJACK_QUESTIONS.length
  ) {
    throw new Error("Numero di domande non valido.");
  }

  return shuffle(BLACKJACK_QUESTIONS)
    .slice(0, questionCount)
    .map((question) => {
      const usedCards = new Set();

      const cards = (question.cards || []).map((rank) => {
        const availableSuits = SUITS.filter(
          (suit) => !usedCards.has(`${rank}-${suit.id}`),
        );

        const suit =
          availableSuits[Math.floor(Math.random() * availableSuits.length)];

        const card = getCard(rank, suit.id);

        usedCards.add(card.id);

        return card;
      });

      return {
        ...question,

        cards,

        options: shuffle(question.options),
      };
    });
}

export function evaluateBlackjackAnswer(question, answer) {
  if (!question.options.includes(answer)) {
    throw new Error("Risposta non valida.");
  }

  return {
    questionId: question.id,

    question: question.question,

    cards: question.cards,

    userAnswer: answer,

    correctAnswer: question.correctAnswer,

    explanation: question.explanation,

    isCorrect: answer === question.correctAnswer,
  };
}

export function getBlackjackQuizResult(answers) {
  const total = answers.length;

  const correct = answers.filter((entry) => entry.isCorrect === true).length;

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    type: "basic-strategy",

    total,

    correct,

    incorrect: total - correct,

    accuracy,

    passed:
      total === BLACKJACK_QUESTION_COUNT &&
      correct / total >= BLACKJACK_MIN_ACCURACY / 100,

    history: answers,
  };
}
