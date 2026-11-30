import { useState } from "react";

import SpeedSelector from "../components/SpeedSelector";
import NumericKeypad from "../components/NumericKeypad";
import ProgressBar from "../components/ProgressBar";
import PlayingCard from "../components/PlayingCard";

import "../styles/components-test.css";

export default function ComponentsTestPage() {
  const [speed, setSpeed] = useState("easy");
  const [answer, setAnswer] = useState("");
  const [confirmedAnswer, setConfirmedAnswer] = useState(null);

  const [progress, setProgress] = useState(0);

  function handleAnswerChange(value) {
    setAnswer(value);
    setConfirmedAnswer(null);
  }

  return (
    <div className="components-test container">
      <h1>Test componenti</h1>

      <section className="components-test-section">
        <SpeedSelector value={speed} onChange={setSpeed} />

        <p>Velocità selezionata: {speed}</p>
      </section>

      <section className="components-test-section">
        <h2>ProgressBar</h2>

        <ProgressBar
          current={progress}
          total={10}
          label="Carte visualizzate"
          showPercentage
        />

        <div className="components-test-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={progress === 0}
            onClick={() => setProgress((prev) => Math.max(0, prev - 1))}
          >
            -1
          </button>

          <button
            type="button"
            className="btn btn-primary"
            disabled={progress === 10}
            onClick={() => setProgress((prev) => Math.min(10, prev + 1))}
          >
            +1
          </button>
        </div>
      </section>

      <section className="components-test-section">
        <h2>NumericKeypad</h2>

        <div className="components-test-card">
          <PlayingCard faceDown size="medium" />
        </div>

        <NumericKeypad
          value={answer}
          onChange={handleAnswerChange}
          onConfirm={setConfirmedAnswer}
        />

        {confirmedAnswer !== null && (
          <p className="components-test-result">
            Risposta confermata: {confirmedAnswer}
          </p>
        )}
      </section>
    </div>
  );
}
