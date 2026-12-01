import { Routes, Route, Link } from "react-router-dom";

import DefaultLayout from "./layout/DefaultLayout";

import Homepage from "./pages/Homepage";
import CountingSystemPage from "./pages/CountingSystemPage";

import CardsTestPage from "./pages/CardsTestPage";
import ComponentsTestPage from "./pages/ComponentsTestPage";
import TrainingTestPage from "./pages/TrainingTestPage";
import SettingsPage from "./pages/SettingsPage";

import TrueCountExercise from "./components/TrueCountExercise";

import DeckEstimationExercise from "./components/DeckEstimationExercise";
import { getLevel } from "./data/levels";

import CombinedCountExercise from "./components/CombinedCountExercise";
import BlackjackQuizExercise from "./components/BlackjackQuizExercise";
import ProbabilityQuizExercise from "./components/ProbabilityQuizExercise";
import TableSimulationExercise from "./components/TableSimulationExercise";

function ComingSoon({ title }) {
  return (
    <section className="container" style={{ paddingBlock: "40px" }}>
      <h1>{title}</h1>

      <p style={{ marginTop: "12px" }}>Sezione in preparazione.</p>
    </section>
  );
}

function NotFound() {
  return (
    <section className="container" style={{ paddingBlock: "40px" }}>
      <h1>404</h1>

      <p style={{ marginBlock: "12px 24px" }}>Pagina non trovata.</p>

      <Link to="/" className="btn btn-primary">
        Torna alla homepage
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<DefaultLayout />}>
        <Route index element={<Homepage />} />

        <Route
          path="hi-lo"
          element={<CountingSystemPage key="hi-lo" systemId="hi-lo" />}
        />

        <Route
          path="hi-opt-1"
          element={<CountingSystemPage key="hi-opt-1" systemId="hi-opt-1" />}
        />

        <Route
          path="hi-opt-2"
          element={<CountingSystemPage key="hi-opt-2" systemId="hi-opt-2" />}
        />

        <Route
          path="zen-count"
          element={<CountingSystemPage key="zen-count" systemId="zen-count" />}
        />

        <Route
          path="allenamento"
          element={<ComingSoon title="Allenamento libero" />}
        />

        <Route path="impostazioni" element={<SettingsPage />} />

        {/* Rotte temporanee di test */}

        <Route path="test-cards" element={<CardsTestPage />} />

        <Route path="test-components" element={<ComponentsTestPage />} />

        <Route path="test-training" element={<TrainingTestPage />} />

        <Route path="*" element={<NotFound />} />

        <Route
          path="test-estimation"
          element={
            <div className="counting-system container">
              <DeckEstimationExercise
                systemId="hi-lo"
                level={getLevel(11)}
                onBack={() => window.history.back()}
                onComplete={(result) => console.log(result)}
              />
            </div>
          }
        />
        {import.meta.env.DEV && (
          <Route
            path="test-true-count"
            element={
              <div className="counting-system container">
                <TrueCountExercise
                  systemId="hi-lo"
                  level={getLevel(12)}
                  onBack={() => window.history.back()}
                  onComplete={(result) => console.log(result)}
                />
              </div>
            }
          />
        )}
        {import.meta.env.DEV && (
          <Route
            path="test-combined-count"
            element={
              <div className="counting-system container">
                <CombinedCountExercise
                  systemId="hi-lo"
                  level={getLevel(13)}
                  onBack={() => window.history.back()}
                  onComplete={(result) => console.log(result)}
                />
              </div>
            }
          />
        )}

        {import.meta.env.DEV && (
          <Route
            path="test-blackjack"
            element={
              <div className="counting-system container">
                <BlackjackQuizExercise
                  systemId="hi-lo"
                  level={getLevel(14)}
                  onBack={() => window.history.back()}
                  onComplete={(result) => console.log(result)}
                />
              </div>
            }
          />
        )}

        {import.meta.env.DEV && (
          <Route
            path="test-probability"
            element={
              <div className="counting-system container">
                <ProbabilityQuizExercise
                  systemId="hi-lo"
                  level={getLevel(15)}
                  onBack={() => window.history.back()}
                  onComplete={(result) => console.log(result)}
                />
              </div>
            }
          />
        )}

        {import.meta.env.DEV && (
          <Route
            path="test-table"
            element={
              <div className="counting-system container">
                <TableSimulationExercise
                  systemId="hi-lo"
                  level={getLevel(16)}
                  onBack={() => window.history.back()}
                  onComplete={(result) => console.log(result)}
                />
              </div>
            }
          />
        )}
      </Route>
    </Routes>
  );
}
