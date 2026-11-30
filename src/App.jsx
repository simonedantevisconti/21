import { Routes, Route, Link } from "react-router-dom";

import DefaultLayout from "./layout/DefaultLayout";
import Homepage from "./pages/Homepage";
import CardsTestPage from "./pages/CardsTestPage";
import ComponentsTestPage from "./pages/ComponentsTestPage";
import TrainingTestPage from "./pages/TrainingTestPage";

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

        <Route path="hi-lo" element={<ComingSoon title="Hi-Lo" />} />

        <Route path="hi-opt-1" element={<ComingSoon title="Hi-Opt I" />} />

        <Route path="hi-opt-2" element={<ComingSoon title="Hi-Opt II" />} />

        <Route path="zen-count" element={<ComingSoon title="Zen Count" />} />

        <Route
          path="allenamento"
          element={<ComingSoon title="Allenamento libero" />}
        />

        <Route
          path="impostazioni"
          element={<ComingSoon title="Impostazioni" />}
        />

        {/* Rotta temporanea di test */}

        <Route path="test-cards" element={<CardsTestPage />} />
        <Route path="test-components" element={<ComponentsTestPage />} />
        <Route path="test-training" element={<TrainingTestPage />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
