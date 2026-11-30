import LevelCard from "./LevelCard";
import ProgressBar from "./ProgressBar";

import { COURSE_CATEGORIES, getLevelsByCategory } from "../data/levels";

import { getCourseStatistics, isLevelCompleted } from "../utils/courseProgress";

import "../styles/course-path.css";

export default function CoursePath({ progress, onSelectLevel }) {
  const statistics = getCourseStatistics(progress);

  return (
    <div className="course-path">
      <section className="course-path-intro">
        <h2>Percorso di apprendimento</h2>

        <p>
          Dalle fondamenta alla simulazione del tavolo, un livello alla volta.
        </p>

        <div className="course-path-summary">
          <article>
            <strong>
              {statistics.completedLevels}/{statistics.totalLevels}
            </strong>

            <span>Livelli completati</span>
          </article>

          <article>
            <strong>
              {statistics.earnedStars}/{statistics.totalStars}
            </strong>

            <span>Stelle ottenute</span>
          </article>
        </div>
      </section>

      {COURSE_CATEGORIES.map((category, index) => {
        const levels = getLevelsByCategory(category.id);

        const completed = levels.filter((level) =>
          isLevelCompleted(progress, level.id),
        ).length;

        return (
          <section className="course-path-category" key={category.id}>
            <div className="course-category-header">
              <div className="course-category-title">
                <div className="course-category-icon">{category.icon}</div>

                <div>
                  <span>Capitolo {index + 1}</span>

                  <h2>{category.title}</h2>

                  <p>{category.description}</p>
                </div>
              </div>

              <ProgressBar
                current={completed}
                total={levels.length}
                label="Completamento"
                color={completed === levels.length ? "success" : "gradient"}
              />
            </div>

            <div className="course-category-levels">
              {levels.map((level) => (
                <LevelCard
                  key={level.id}
                  level={level}
                  progress={progress}
                  onSelect={onSelectLevel}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
