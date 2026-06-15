import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import { TopicStageNav } from "../components/TopicStageNav";
import { gameCatalog, learningModules } from "../data/content";
import { useProgress } from "../context/ProgressContext";
import { isApplicationUnlocked } from "../lib/progress";

function openExternalResource(href: string) {
  window.location.assign(href);
}

export function ApplyPage() {
  const { moduleId } = useParams();
  const { progress, completeApplication } = useProgress();
  const moduleIndex = learningModules.findIndex((entry) => entry.id === moduleId);
  const module = moduleIndex >= 0 ? learningModules[moduleIndex] : undefined;
  const nextModule =
    moduleIndex >= 0 && moduleIndex < learningModules.length - 1
      ? learningModules[moduleIndex + 1]
      : undefined;

  if (!module) {
    return (
      <section className="empty-state">
        <h1>Apply page not found</h1>
        <Link to="/" className="primary-button">
          Back home
        </Link>
      </section>
    );
  }

  const linkedGame = gameCatalog.find((entry) => entry.id === module.gameId);
  const unlocked = isApplicationUnlocked(
    module.id,
    progress,
    learningModules,
    gameCatalog,
  );
  const completed = progress.completedApplications.includes(module.id);

  if (!unlocked || !linkedGame) {
    return (
      <div className="page-stack">
        {linkedGame ? (
          <TopicStageNav
            activeStage="apply"
            game={linkedGame}
            module={module}
            progress={progress}
          />
        ) : null}
        <section className="empty-state">
          <h1>This application stage is still locked</h1>
          <p>Finish the topic and the related game first, then return here for the practical steps.</p>
          <Link to={`/learn/${module.id}`} className="primary-button">
            Back to topic
          </Link>
        </section>
      </div>
    );
  }

  return (
    <motion.div
      className="page-stack"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <section className="module-hero module-hero-single">
        <div className="module-hero-copy">
          <span className="eyebrow">Stage 3 · Apply in Real Life</span>
          <h1>{module.applicationHeadline}</h1>
          <p>{module.applicationSupport}</p>
          <TopicStageNav
            activeStage="apply"
            game={linkedGame}
            module={module}
            progress={progress}
          />
        </div>
      </section>

      <section className="application-grid">
        {module.applicationSteps.map((step, index) => (
          <article key={step.id} className="application-card">
            <div className="application-card-top">
              <span className="application-step-number">0{index + 1}</span>
              <span className="eyebrow">Action step</span>
            </div>
            <h2>{step.title}</h2>
            <p>{step.summary}</p>
            {step.bullets.length ? (
              <ul className="clean-list">
                {step.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
            {step.note ? <div className="application-note">{step.note}</div> : null}
          </article>
        ))}
      </section>

      {module.applicationResources?.length ? (
        <section className="application-walkthrough-card">
          <div className="card-head">
            <span className="eyebrow">Practical resources</span>
          </div>
          <h2>{module.applicationResourcesTitle ?? "Helpful resources"}</h2>
          {module.applicationResourcesIntro ? (
            <p>{module.applicationResourcesIntro}</p>
          ) : null}
          <div className="resource-grid">
            {module.applicationResources.map((resource) => (
              <div key={resource.title} className="resource-card">
                {resource.label ? <span className="eyebrow">{resource.label}</span> : null}
                <strong>{resource.title}</strong>
                <p>{resource.description}</p>
                {resource.links?.length ? (
                  <div className="resource-links">
                    {resource.links.map((link) => (
                      <button
                        key={link.href}
                        type="button"
                        className="resource-link"
                        onClick={() => openExternalResource(link.href)}
                      >
                        {link.label}
                      </button>
                    ))}
                  </div>
                ) : resource.href ? (
                  <button
                    type="button"
                    className="resource-link"
                    onClick={() => openExternalResource(resource.href!)}
                  >
                    Open resource
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="application-walkthrough-card">
          <div className="card-head">
            <span className="eyebrow">Practical recap</span>
            <span className={completed ? "status-pill status-complete" : "status-pill"}>
              {completed ? "Completed" : "In progress"}
            </span>
          </div>
          <h2>What this stage should help you do</h2>
          <div className="overview-list">
            <div className="overview-pill">
              <strong>Know the first step</strong>
              <span>You should know how to begin without guessing.</span>
            </div>
            <div className="overview-pill">
              <strong>Use a sound beginner default</strong>
              <span>A simple, well-chosen first move is usually enough.</span>
            </div>
            <div className="overview-pill">
              <strong>Take action this week</strong>
              <span>The goal is a practical next step, not perfect timing.</span>
            </div>
          </div>
        </section>
      )}

      <div className="lesson-actions">
        <Link to={linkedGame.route} className="secondary-button">
          Back to game
        </Link>

        {completed ? (
          <Link
            to={nextModule ? `/learn/${nextModule.id}` : "/community"}
            className="primary-button"
          >
            {nextModule ? `Next topic: ${nextModule.title}` : "Go to community finale"}
          </Link>
        ) : (
          <button
            type="button"
            className="primary-button"
            onClick={() => completeApplication(module.id)}
          >
            Complete application stage
          </button>
        )}
      </div>
    </motion.div>
  );
}
