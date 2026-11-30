import "../styles/homepage.css";

const statistics = [
  {
    label: "Precisione",
    value: "0%",
    color: "blue",
  },
  {
    label: "Carte analizzate",
    value: "0",
    color: "pink",
  },
  {
    label: "Livelli completati",
    value: "0",
    color: "pink",
  },
  {
    label: "Tempo di studio",
    value: "0m",
    color: "blue",
  },
];

const courses = [
  { name: "Hi-Lo", progress: 0 },
  { name: "Hi-Opt I", progress: 0 },
  { name: "Hi-Opt II", progress: 0 },
  { name: "Zen Count", progress: 0 },
];

export default function Homepage() {
  return (
    <div className="homepage container">
      <section className="homepage-intro">
        <span className="homepage-eyebrow">21 — BLACKJACK TRAINER</span>

        <h1>Le tue statistiche</h1>

        <p>Monitora i tuoi allenamenti e i tuoi progressi.</p>
      </section>

      <section
        className="homepage-statistics"
        aria-label="Statistiche personali"
      >
        {statistics.map((stat) => (
          <article className="homepage-stat-card" key={stat.label}>
            <strong className={`homepage-stat-value ${stat.color}`}>
              {stat.value}
            </strong>

            <span className="homepage-stat-label">{stat.label}</span>
          </article>
        ))}
      </section>

      <section className="homepage-section">
        <h2>I tuoi progressi</h2>

        <div className="homepage-progress-list">
          {courses.map((course) => (
            <article className="homepage-progress-card" key={course.name}>
              <div className="homepage-progress-header">
                <h3>{course.name}</h3>
                <span>{course.progress}%</span>
              </div>

              <div
                className="homepage-progress-track"
                role="progressbar"
                aria-label={`Progressi ${course.name}`}
                aria-valuenow={course.progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="homepage-progress-fill"
                  style={{
                    width: `${course.progress}%`,
                  }}
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="homepage-section">
        <h2>Ultimi allenamenti</h2>

        <div className="homepage-empty-state">
          <span className="homepage-empty-icon">♠</span>

          <h3>Nessun allenamento</h3>

          <p>Qui troverai lo storico dei tuoi allenamenti.</p>
        </div>
      </section>
    </div>
  );
}
