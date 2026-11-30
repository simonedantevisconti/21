import ProgressBar from "./ProgressBar";

import { getCourseStatistics } from "../utils/courseProgress";

import "../styles/course-statistics.css";

export default function CourseStatistics({ progress, systemName }) {
  const statistics = getCourseStatistics(progress);

  const items = [
    {
      label: "Livelli completati",
      value: `${statistics.completedLevels}/` + statistics.totalLevels,
    },
    {
      label: "Stelle ottenute",
      value: `${statistics.earnedStars}/` + statistics.totalStars,
    },
    {
      label: "Completamento",
      value: `${statistics.percentage}%`,
    },
    {
      label: "Livelli rimanenti",
      value: statistics.totalLevels - statistics.completedLevels,
    },
  ];

  return (
    <section className="course-statistics">
      <h2>Statistiche {systemName}</h2>

      <div className="course-statistics-grid">
        {items.map((item) => (
          <article key={item.label}>
            <strong>{item.value}</strong>

            <span>{item.label}</span>
          </article>
        ))}
      </div>

      <div className="course-statistics-progress">
        <ProgressBar
          current={statistics.completedLevels}
          total={statistics.totalLevels}
          label="Avanzamento del corso"
          showPercentage
        />

        <ProgressBar
          current={statistics.earnedStars}
          total={statistics.totalStars}
          label="Stelle ottenute"
          color="pink"
          showPercentage
        />
      </div>

      <div className="course-statistics-note">
        <h3>Statistiche avanzate</h3>

        <p>
          Precisione media, tempi di risposta, storico degli esercizi e
          risultati delle simulazioni saranno disponibili con il salvataggio dei
          dati.
        </p>
      </div>
    </section>
  );
}
