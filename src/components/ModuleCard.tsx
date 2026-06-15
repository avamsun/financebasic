import { Link } from "react-router-dom";
import { gameCatalog } from "../data/content";
import type { LearningModule } from "../types";

interface ModuleCardProps {
  module: LearningModule;
  unlocked: boolean;
  completed: boolean;
}

export function ModuleCard({
  module,
  unlocked,
  completed,
}: ModuleCardProps) {
  const linkedGame = gameCatalog.find((game) => game.id === module.gameId);

  return (
    <article className="module-card">
      <div className="module-card-top">
        <span className="eyebrow">{module.heroLabel}</span>
        <span className={completed ? "status-pill status-complete" : "status-pill"}>
          {completed ? "Cleared" : unlocked ? "Ready" : "Locked"}
        </span>
      </div>

      <h3>{module.title}</h3>
      <p>{module.summary}</p>

      <div className="module-stat-row">
        {module.quickFacts.slice(0, 2).map((fact) => (
          <div key={fact.label} className="module-mini-stat">
            <strong>{fact.value}</strong>
            <span>{fact.label}</span>
          </div>
        ))}
      </div>

      {linkedGame ? (
        <div className="module-subline">
          Route: <strong>{`Learn -> ${linkedGame.title} -> Apply`}</strong>
        </div>
      ) : null}

      {unlocked ? (
        <Link to={`/learn/${module.id}`} className="card-link">
          {completed ? (
            <>
              Reopen topic
            </>
          ) : (
            <>
              Start topic
            </>
          )}
        </Link>
      ) : (
        <div className="locked-inline">
          Finish the previous topic first
        </div>
      )}
    </article>
  );
}
