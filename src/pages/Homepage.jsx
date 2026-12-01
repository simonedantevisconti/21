import { Link } from "react-router-dom";

import RecentSessions from "../components/RecentSessions";

import useDashboardStatistics from "../hooks/useDashboardStatistics";

import { formatStudyTime } from "../utils/dashboardStatistics";

import "../styles/homepage.css";

export default function Homepage() {
  const { statistics, loading, error, retry } = useDashboardStatistics();

  const numberFormatter = new Intl.NumberFormat("it-IT");

  const cards = [
    {
      label: "Precisione",
      value: statistics.totalAnswers > 0 ? `${statistics.accuracy}%` : "—",
      color: "blue",
    },
    {
      label: "Carte analizzate",
      value: numberFormatter.format(statistics.cardsAnalyzed),
      color: "pink",
    },
    {
      label: "Livelli completati",
      value: `${statistics.completedLevels}/${statistics.totalLevels}`,
      color: "pink",
    },
    {
      label: "Tempo di studio",
      value: formatStudyTime(statistics.totalDuration),
      color: "blue",
    },
    {
      label: "Allenamenti",
      value: numberFormatter.format(statistics.totalSessions),
      color: "blue",
    },
    {
      label: "Stelle ottenute",
      value: `${statistics.earnedStars}/${statistics.totalStars}`,
      color: "pink",
    },
  ];

  return (
    <div className="homepage container">
      <section className="homepage-intro">
        <span className="homepage-eyebrow">21 — BLACKJACK TRAINER</span>

        <h1>Le tue statistiche</h1>

        <p>Monitora i tuoi allenamenti e i tuoi progressi.</p>
      </section>

      {loading ? (
        <div className="homepage-empty-state" role="status">
          <span className="homepage-empty-icon">♠</span>

          <h3>Caricamento statistiche</h3>

          <p>Recupero dei tuoi progressi...</p>
        </div>
      ) : error ? (
        <div className="homepage-empty-state">
          <h3>Errore di sincronizzazione</h3>

          <p>{error}</p>

          <button type="button" className="btn btn-primary" onClick={retry}>
            Riprova
          </button>
        </div>
      ) : (
        <>
          <section
            className="homepage-statistics"
            aria-label="Statistiche personali"
          >
            {cards.map((stat) => (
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
              {statistics.courses.map((course) => (
                <Link
                  to={`/${course.id}`}
                  className="homepage-progress-card"
                  key={course.id}
                >
                  <div className="homepage-progress-header">
                    <h3>{course.name}</h3>

                    <span>{course.percentage}%</span>
                  </div>

                  <div
                    className="homepage-progress-track"
                    role="progressbar"
                    aria-label={`Progressi ${course.name}`}
                    aria-valuenow={course.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="homepage-progress-fill"
                      style={{
                        width: `${course.percentage}%`,
                      }}
                    />
                  </div>

                  <div className="homepage-progress-details">
                    <span>
                      {course.completedLevels}/{course.totalLevels} livelli
                    </span>

                    <span className="homepage-progress-stars">
                      ★ {course.earnedStars}/{course.totalStars}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="homepage-section">
        <h2>Ultimi allenamenti</h2>

        <RecentSessions />
      </section>
    </div>
  );
}
