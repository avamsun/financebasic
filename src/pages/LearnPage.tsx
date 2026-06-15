import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LessonStepCard } from "../components/LessonStepCard";
import { TopicStageNav } from "../components/TopicStageNav";
import { gameCatalog, learningModules } from "../data/content";
import { useProgress } from "../context/ProgressContext";
import { isModuleUnlocked } from "../lib/progress";

function openExternalResource(href: string) {
  window.location.assign(href);
}

export function LearnPage() {
  const { moduleId } = useParams();
  const { progress, completeModule } = useProgress();
  const [choices, setChoices] = useState<Record<string, string>>({});

  const moduleIndex = learningModules.findIndex((entry) => entry.id === moduleId);
  const module = moduleIndex >= 0 ? learningModules[moduleIndex] : undefined;
  const previousModule = moduleIndex > 0 ? learningModules[moduleIndex - 1] : undefined;
  const nextModule =
    moduleIndex >= 0 && moduleIndex < learningModules.length - 1
      ? learningModules[moduleIndex + 1]
      : undefined;

  const linkedGame = useMemo(
    () => gameCatalog.find((entry) => entry.id === module?.gameId),
    [module],
  );

  if (!module) {
    return (
      <section className="empty-state">
        <h1>Topic not found</h1>
        <Link to="/" className="primary-button">
          Back home
        </Link>
      </section>
    );
  }

  const unlocked = isModuleUnlocked(learningModules, module.id, progress);
  const completed = progress.completedModules.includes(module.id);
  const gamePlayed = linkedGame ? progress.gameScores[linkedGame.id] !== undefined : false;
  const applicationDone = progress.completedApplications.includes(module.id);
  const visibleSteps = module.hiddenStepIds?.length
    ? module.steps.filter((step) => !module.hiddenStepIds?.includes(step.id))
    : module.steps;
  const recapItems = [
    ...(module.recapItems ?? []),
    ...visibleSteps
      .filter((step) => !module.hiddenRecapStepIds?.includes(step.id))
      .map((step) => ({
        title: step.heading,
        text: step.takeaway,
      })),
  ];
  const optionalLessonSections =
    module.optionalLessonSections ??
    (module.optionalLessonSection ? [module.optionalLessonSection] : []);
  const tipCard = module.tipText ? (
    <div
      className={
        module.tipPlacement === "before-recap"
          ? "pdf-highlight module-tip-card"
          : "pdf-highlight"
      }
    >
      <span className="eyebrow">{module.tipLabel ?? "Key tip"}</span>
      <p>{module.tipText}</p>
    </div>
  ) : null;

  if (!unlocked) {
    return (
      <section className="empty-state">
        <h1>This topic is still locked</h1>
        <p>Finish the previous topic first so the learning sequence stays clear.</p>
        <Link to="/" className="primary-button">
          Go to homepage
        </Link>
      </section>
    );
  }

  const primaryAction = !completed
      ? {
        label: "Finish topic",
        onClick: () => completeModule(module.id, 100),
      }
      : linkedGame && !gamePlayed
      ? {
          label: `Play ${linkedGame.title}`,
          to: linkedGame.route,
        }
      : !applicationDone
        ? {
            label: "Apply this topic",
            to: `/apply/${module.id}`,
          }
        : nextModule
        ? {
            label: `Next topic: ${nextModule.title}`,
            to: `/learn/${nextModule.id}`,
          }
        : {
            label: "Go to community finale",
            to: "/community",
          };

  return (
    <motion.div
      className="page-stack"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <section className="module-hero">
        <div className="module-hero-copy">
          <span className="eyebrow">{module.heroLabel}</span>
          <h1>{module.title}</h1>
          <p>{module.heroHeadline}</p>
          <TopicStageNav
            activeStage="learn"
            game={linkedGame}
            module={module}
            progress={progress}
          />
        </div>

        <div className="module-hero-panel">
          {module.hideQuickFacts ? null : (
            <div className="module-fact-grid">
              {module.quickFacts.map((fact) => (
                <div key={fact.label} className="module-fact-card">
                  <span>{fact.label}</span>
                  <strong>{fact.value}</strong>
                </div>
              ))}
            </div>
          )}
          <div className="module-note-stack">
            {module.pdfHighlight ? (
              <div className="pdf-highlight">
                <span className="eyebrow">{module.highlightLabel ?? "Key idea"}</span>
                <p>{module.pdfHighlight}</p>
              </div>
            ) : null}
            {module.tipPlacement === "before-recap" ? null : tipCard}
          </div>
        </div>
      </section>

      {module.hideJourneyRail ? null : (
        <section className="journey-rail">
          {learningModules.map((entry) => {
            const state = progress.completedModules.includes(entry.id)
              ? "done"
              : entry.id === module.id
                ? "live"
                : isModuleUnlocked(learningModules, entry.id, progress)
                  ? "ready"
                  : "locked";

            return (
              <div key={entry.id} className={`journey-node journey-node-${state}`}>
                <span>{entry.level}</span>
                <strong>{entry.title}</strong>
              </div>
            );
          })}
        </section>
      )}

      <section className="module-step-grid">
        {visibleSteps.map((step) => (
          <LessonStepCard
            key={step.id}
            step={step}
            selectedOptionId={choices[step.id]}
            onSelect={(optionId) =>
              setChoices((current) => ({
                ...current,
                [step.id]: optionId,
              }))
            }
          />
        ))}
      </section>

      {module.tipPlacement === "before-recap" ? tipCard : null}

      <section className="module-summary-card">
        <div className="card-head">
          <span className="eyebrow">Key recap</span>
          <span className={completed ? "status-pill status-complete" : "status-pill"}>
            {completed ? "Completed" : "In progress"}
          </span>
        </div>
        <h2>{module.title}: key points</h2>
        <div className="overview-list">
          {recapItems.map((item) => (
            <div key={item.title} className="overview-pill">
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </section>

      {optionalLessonSections.map((section) => (
        <section key={section.title} className="module-summary-card optional-lesson-card">
          <div className="card-head">
            <span className="eyebrow">{section.eyebrow}</span>
          </div>
          <h2>{section.title}</h2>
          <p>{section.body}</p>
          <div className="overview-list">
            {section.items.map((item) => (
              <div key={item.title} className="overview-pill">
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
          {section.takeaway ? (
            <div className="takeaway-row">
              <span className="eyebrow">Takeaway</span>
              <p>{section.takeaway}</p>
            </div>
          ) : null}
          {section.links?.length ? (
            <div className="resource-links optional-lesson-links">
              {section.links.map((link) => (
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
          ) : null}
        </section>
      ))}

      <div className="lesson-actions">
        {previousModule ? (
          <Link to={`/learn/${previousModule.id}`} className="secondary-button">
            Previous topic
          </Link>
        ) : (
          <Link to="/" className="secondary-button">
            Back home
          </Link>
        )}

        {"to" in primaryAction ? (
          <Link to={primaryAction.to!} className="primary-button">
            {primaryAction.label}
          </Link>
        ) : (
          <button
            type="button"
            className="primary-button"
            onClick={primaryAction.onClick}
          >
            {primaryAction.label}
          </button>
        )}
      </div>
    </motion.div>
  );
}
