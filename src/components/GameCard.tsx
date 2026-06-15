import { Link } from "react-router-dom";
import type { GameDefinition } from "../types";

interface GameCardProps {
  game: GameDefinition;
  unlocked: boolean;
  score?: number;
}

export function GameCard({ game, unlocked, score }: GameCardProps) {
  return (
    <article className="game-card">
      <div className="card-head">
        <span className="eyebrow">{game.tagline}</span>
        <span className={`accent-pill accent-${game.accent}`}>
          {game.estimatedMinutes} min
        </span>
      </div>

      <h3>{game.title}</h3>
      <p>{game.summary}</p>

      <div className="game-copy-row">
        <div>
          <span>Goal</span>
          <strong>{game.goal}</strong>
        </div>
        <div>
          <span>Controls</span>
          <strong>{game.controls}</strong>
        </div>
      </div>

      <div className="meta-row">
        <span>{game.resultHint}</span>
        {typeof score === "number" ? <span>Best run {score}</span> : null}
      </div>

      {unlocked ? (
        <Link to={game.route} className="card-link">
          Play game
        </Link>
      ) : (
        <div className="locked-inline">
          Finish the topic to unlock this game
        </div>
      )}
    </article>
  );
}
