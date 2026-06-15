import type { RefObject } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export type TopicVisualVariant =
  | "budget"
  | "saving"
  | "investing"
  | "credit"
  | "retirement";

export interface TopicDirectoryCardData {
  id: string;
  title: string;
  eyebrow: string;
  blurb: string;
  visual: TopicVisualVariant;
  status: string;
  learnTo: string;
  learnDisabled: boolean;
  gameTo: string;
  gameDisabled: boolean;
  applyTo: string;
  applyDisabled: boolean;
  learnDone: boolean;
  gameDone: boolean;
  applyDone: boolean;
}

interface TopicDirectorySectionProps {
  cards: TopicDirectoryCardData[];
  sectionRef: RefObject<HTMLElement>;
}

function TopicVisual({ variant }: { variant: TopicVisualVariant }) {
  if (variant === "budget") {
    return (
      <div className="topic-visual topic-visual-budget" aria-hidden="true">
        <div className="topic-visual-halo" />
        <div className="topic-visual-receipt">
          <span />
          <span />
          <span />
        </div>
        <div className="topic-visual-bars">
          <i />
          <i />
          <i />
        </div>
      </div>
    );
  }

  if (variant === "saving") {
    return (
      <div className="topic-visual topic-visual-saving" aria-hidden="true">
        <div className="topic-visual-halo" />
        <div className="topic-visual-piggy" />
        <div className="topic-visual-coins">
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  }

  if (variant === "credit") {
    return (
      <div className="topic-visual topic-visual-credit" aria-hidden="true">
        <div className="topic-visual-halo" />
        <div className="topic-visual-card">
          <span />
        </div>
        <div className="topic-visual-meter">
          <i />
        </div>
      </div>
    );
  }

  if (variant === "retirement") {
    return (
      <div className="topic-visual topic-visual-retirement" aria-hidden="true">
        <div className="topic-visual-halo" />
        <div className="topic-visual-city">
          <span />
          <span />
          <span />
        </div>
        <div className="topic-visual-coinburst" />
      </div>
    );
  }

  return (
    <div className="topic-visual topic-visual-investing" aria-hidden="true">
      <div className="topic-visual-halo" />
      <div className="topic-visual-chart" />
      <div className="topic-visual-line">
        <i />
      </div>
    </div>
  );
}

function ActionPill({
  label,
  to,
  disabled,
}: {
  label: string;
  to: string;
  disabled: boolean;
}) {
  if (disabled) {
    return (
      <span className="topic-action-pill topic-action-pill-disabled">{label}</span>
    );
  }

  return (
    <Link to={to} className="topic-action-pill">
      {label}
    </Link>
  );
}

export function TopicDirectorySection({
  cards,
  sectionRef,
}: TopicDirectorySectionProps) {
  return (
    <section
      ref={sectionRef}
      id="topic-directory"
      className="topic-directory-section"
    >
      <motion.div
        className="topic-directory-banner"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <span className="landing-kicker">Pick a lane</span>
        <h2>Choose the money topic you want to make feel way less scary.</h2>
        <p>Each card opens a short learn, play, and apply run.</p>
      </motion.div>

      <div className="topic-directory-grid">
        {cards.map((card, index) => (
          <motion.article
            key={card.id}
            className={`topic-directory-card topic-directory-card-${card.visual}`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: index * 0.06,
              ease: "easeOut",
            }}
            whileHover={{ y: -6, scale: 1.01 }}
          >
            <div className="topic-card-topline">
              <span className="topic-card-kicker">{card.eyebrow}</span>
              <span className="topic-card-status">{card.status}</span>
            </div>

            <div className="topic-card-body">
              <div className="topic-card-copy">
                <Link
                  to={card.learnTo}
                  className="topic-card-main-link"
                  aria-label={`Open ${card.title}`}
                >
                  <div>
                    <h3>{card.title}</h3>
                    <p>{card.blurb}</p>
                  </div>
                  <span className="topic-card-arrow">Open</span>
                </Link>

                <div className="topic-card-track" aria-label={`${card.title} progression`}>
                  <span
                    className={
                      card.learnDone
                        ? "topic-track-node topic-track-node-done"
                        : "topic-track-node topic-track-node-live"
                    }
                  >
                    Learn
                  </span>
                  <span
                    className={
                      card.gameDone
                        ? "topic-track-node topic-track-node-done"
                        : !card.gameDisabled
                          ? "topic-track-node topic-track-node-live"
                          : "topic-track-node"
                    }
                  >
                    Game
                  </span>
                  <span
                    className={
                      card.applyDone
                        ? "topic-track-node topic-track-node-done"
                        : !card.applyDisabled
                          ? "topic-track-node topic-track-node-live"
                          : "topic-track-node"
                    }
                  >
                    Apply
                  </span>
                </div>
              </div>

              <TopicVisual variant={card.visual} />
            </div>

            <div className="topic-card-actions">
              <ActionPill
                label="Learn"
                to={card.learnTo}
                disabled={card.learnDisabled}
              />
              <ActionPill
                label="Game"
                to={card.gameTo}
                disabled={card.gameDisabled}
              />
              <ActionPill
                label="Apply"
                to={card.applyTo}
                disabled={card.applyDisabled}
              />
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
