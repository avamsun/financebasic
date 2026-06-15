import { Link } from "react-router-dom";
import type { GameDefinition, LearningModule, UserProgress } from "../types";

type TopicStage = "learn" | "play" | "apply";

interface TopicStageNavProps {
  activeStage: TopicStage;
  game?: GameDefinition;
  module: LearningModule;
  progress: UserProgress;
}

export function TopicStageNav({
  activeStage,
  game,
  module,
  progress,
}: TopicStageNavProps) {
  const stages = [
    {
      id: "learn" as const,
      label: "1. Learn",
      to: `/learn/${module.id}`,
      done: progress.completedModules.includes(module.id),
    },
    {
      id: "play" as const,
      label: "2. Play",
      to: game?.route ?? `/learn/${module.id}`,
      done: game ? progress.gameScores[game.id] !== undefined : false,
    },
    {
      id: "apply" as const,
      label: "3. Apply",
      to: `/apply/${module.id}`,
      done: progress.completedApplications.includes(module.id),
    },
  ];

  return (
    <nav className="application-stage-pill-row" aria-label={`${module.topic} stages`}>
      {stages.map((stage) => {
        const isActive = stage.id === activeStage;
        const classes = [
          "application-stage-pill",
          module.uniformStagePills ? "application-stage-pill-uniform" : "",
          stage.done ? "application-stage-pill-done" : "",
          isActive ? "application-stage-pill-active" : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <Link
            key={stage.id}
            to={stage.to}
            className={classes}
            aria-current={isActive ? "page" : undefined}
          >
            {stage.label}
          </Link>
        );
      })}
    </nav>
  );
}
