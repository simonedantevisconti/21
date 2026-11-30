export const PROBABILITY_QUESTIONS = [
  {
    id: "PR001",
    question: "Quanti assi contiene un mazzo standard?",
    options: ["2", "4", "8", "12"],
    correctAnswer: "4",
    explanation: "Un mazzo standard contiene quattro assi, uno per seme.",
  },
  {
    id: "PR002",
    question: "Qual è la probabilità di estrarre un asso da un mazzo completo?",
    options: ["4 / 52", "1 / 52", "13 / 52", "4 / 13"],
    correctAnswer: "4 / 52",
    explanation: "Gli assi sono quattro su cinquantadue carte.",
  },
  {
    id: "PR003",
    question: "Una probabilità del 100% indica cosa?",
    options: [
      "Evento impossibile",
      "Evento certo nel modello",
      "Evento poco probabile",
      "Evento casuale al 50%",
    ],
    correctAnswer: "Evento certo nel modello",
    explanation:
      "Una probabilità pari a 1 indica un evento certo nel modello considerato.",
  },
  {
    id: "PR004",
    question:
      "Con 10 crediti virtuali e una vittoria 1:1, qual è il profitto netto?",
    options: ["5", "10", "15", "20"],
    correctAnswer: "10",
    explanation: "Una vittoria 1:1 produce un profitto pari alla puntata.",
  },
  {
    id: "PR005",
    question:
      "Con 10 crediti e un blackjack pagato 3:2, qual è il profitto netto?",
    options: ["10", "15", "20", "25"],
    correctAnswer: "15",
    explanation: "Il profitto equivale a 10 moltiplicato per 1,5.",
  },
  {
    id: "PR006",
    question:
      "Con 10 crediti e un blackjack 3:2, quanti crediti vengono restituiti complessivamente?",
    options: ["10", "15", "20", "25"],
    correctAnswer: "25",
    explanation: "Si sommano i 10 crediti iniziali ai 15 di profitto.",
  },
  {
    id: "PR007",
    question: "Qual è il profitto netto in caso di Push?",
    options: ["Zero", "Metà puntata", "Doppia puntata", "Puntata intera"],
    correctAnswer: "Zero",
    explanation: "Nel pareggio viene restituita la puntata senza profitto.",
  },
  {
    id: "PR008",
    question: "Con 20 crediti e una resa consentita, qual è la perdita?",
    options: ["0", "5", "10", "20"],
    correctAnswer: "10",
    explanation: "La resa comporta normalmente la perdita di metà puntata.",
  },
  {
    id: "PR009",
    question: "Cosa rappresenta il valore atteso?",
    options: [
      "Il risultato medio teorico",
      "La vincita garantita",
      "Il numero di carte",
      "Il saldo attuale",
    ],
    correctAnswer: "Il risultato medio teorico",
    explanation: "Il valore atteso descrive la media teorica degli esiti.",
  },
  {
    id: "PR010",
    question:
      "Un valore atteso positivo garantisce una vincita nella prossima mano?",
    options: ["Sì", "No", "Solo con Hi-Lo", "Solo con sei mazzi"],
    correctAnswer: "No",
    explanation: "Il valore atteso non determina l'esito della singola mano.",
  },
  {
    id: "PR011",
    question:
      "Un evento paga +10 oppure -10 crediti, entrambi con probabilità del 50%. Qual è il valore atteso?",
    options: ["-10", "-5", "0", "+10"],
    correctAnswer: "0",
    explanation: "0,5 × 10 + 0,5 × (-10) = 0.",
  },
  {
    id: "PR012",
    question:
      "Un evento paga +10 con probabilità del 40% e -10 con probabilità del 60%. Qual è il valore atteso?",
    options: ["-6", "-2", "0", "+2"],
    correctAnswer: "-2",
    explanation: "0,4 × 10 + 0,6 × (-10) = -2.",
  },
  {
    id: "PR013",
    question: "Cosa misura la varianza?",
    options: [
      "La dispersione dei risultati",
      "Il numero di mazzi",
      "La velocità del dealer",
      "La puntata iniziale",
    ],
    correctAnswer: "La dispersione dei risultati",
    explanation:
      "La varianza misura la dispersione quadratica rispetto al valore atteso.",
  },
  {
    id: "PR014",
    question: "Un vantaggio del banco dell'1% indica cosa?",
    options: [
      "Una perdita media teorica dell'1%",
      "Una certezza di perdere",
      "Una probabilità di vittoria dell'1%",
      "Una commissione fissa",
    ],
    correctAnswer: "Una perdita media teorica dell'1%",
    explanation:
      "Il vantaggio del banco è riferito al valore atteso rispetto alla puntata iniziale.",
  },
  {
    id: "PR015",
    question:
      "Raddoppiare una puntata modifica da solo la probabilità di vittoria?",
    options: ["Sì, la raddoppia", "No", "La dimezza", "La rende certa"],
    correctAnswer: "No",
    explanation:
      "L'importo impegnato modifica l'esposizione economica, non da solo la probabilità degli esiti.",
  },
  {
    id: "PR016",
    question:
      "Un True Count di +3 significa automaticamente una probabilità di vittoria del 53%?",
    options: ["Sì", "No", "Solo con Zen Count", "Solo con Hi-Opt II"],
    correctAnswer: "No",
    explanation:
      "Il True Count non è direttamente una percentuale di vittoria.",
  },
  {
    id: "PR017",
    question:
      "I valori di True Count di sistemi differenti sono automaticamente equivalenti?",
    options: ["Sì", "No", "Solo se positivi", "Solo con un mazzo"],
    correctAnswer: "No",
    explanation:
      "I sistemi assegnano valori differenti alle carte e richiedono interpretazioni specifiche.",
  },
  {
    id: "PR018",
    question: "La conoscenza del conteggio elimina il rischio di perdita?",
    options: ["Sì", "No", "Solo dopo 100 mani", "Solo in modalità Hard"],
    correctAnswer: "No",
    explanation: "Il conteggio non elimina la variabilità degli esiti.",
  },
  {
    id: "PR019",
    question:
      "Se il valore atteso è negativo, una sequenza di vittorie lo rende automaticamente positivo?",
    options: ["Sì", "No", "Dopo tre vittorie", "Dopo dieci vittorie"],
    correctAnswer: "No",
    explanation:
      "I risultati passati non modificano da soli il valore atteso del modello.",
  },
  {
    id: "PR020",
    question: "Quale valuta verrà utilizzata nel simulatore di 21?",
    options: ["Euro", "Dollari", "Crediti virtuali", "Criptovalute"],
    correctAnswer: "Crediti virtuali",
    explanation:
      "Il simulatore è uno strumento didattico senza puntate in denaro reale.",
  },
];
