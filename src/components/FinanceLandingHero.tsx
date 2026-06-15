import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { GooeyText } from "./GooeyText";

interface FinanceLandingHeroProps {
  startTo: string;
  onExploreTopics: () => void;
}

const floatingBadges = [
  { label: "HYSA glow", className: "hero-float hero-float-left" },
  {
    label: "ETF energy",
    className: "hero-float hero-float-right",
  },
  {
    label: "Credit guardrails",
    className: "hero-float hero-float-bottom",
  },
];

export function FinanceLandingHero({
  startTo,
  onExploreTopics,
}: FinanceLandingHeroProps) {
  return (
    <section className="landing-hero">
      <div className="landing-hero-glow landing-hero-glow-left" aria-hidden="true" />
      <div className="landing-hero-glow landing-hero-glow-right" aria-hidden="true" />

      <div className="landing-hero-inner">
        {floatingBadges.map(({ label, className }, index) => (
          <motion.div
            key={label}
            className={className}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: [0, -6, 0] }}
            transition={{
              duration: 5.8,
              delay: 0.35 + index * 0.12,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <span>{label}</span>
          </motion.div>
        ))}

        <motion.div
          className="landing-hero-copy"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <span className="landing-kicker">Finance Basics</span>
          <GooeyText
            texts={[
              "Finance Easy",
              "Build Wealth",
              "Play To Learn",
              "Money Simple",
              "Finance Basics",
            ]}
            morphTime={0.74}
            cooldownTime={1.65}
            className="landing-gooey-wrap"
            textClassName="landing-gooey-text"
          />
          <p className="landing-hero-subtitle">
            Learn personal finance through games, interaction, and real-world
            simulations.
          </p>

          <div className="landing-hero-actions">
            <Link to={startTo} className="hero-primary-button">
              Start Learning
            </Link>
            <button
              type="button"
              className="hero-secondary-button"
              onClick={onExploreTopics}
            >
              Play Games
            </button>
          </div>

          <div className="landing-hero-stats" aria-label="Finance Basics features">
            <div className="landing-stat-pill">
              <strong>5</strong>
              <span>topics</span>
            </div>
            <div className="landing-stat-pill">
              <strong>5</strong>
              <span>games</span>
            </div>
            <div className="landing-stat-pill">
              <strong>1</strong>
              <span>next step each</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="landing-hero-visual"
          initial={{ opacity: 0, scale: 0.96, y: 28 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, ease: "easeOut", delay: 0.08 }}
        >
          <div className="hero-visual-backdrop" aria-hidden="true" />

          <motion.div
            className="hero-finance-panel hero-finance-panel-main"
            animate={{ y: [0, -10, 0], rotate: [0, 1.4, 0] }}
            transition={{
              duration: 7,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <div className="hero-panel-head">
              <span>Growth mode</span>
            </div>
            <div className="hero-panel-chart">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="hero-panel-line">
              <i />
            </div>
            <div className="hero-panel-foot">
              <small>steady money wins</small>
              <strong>+ long game</strong>
            </div>
          </motion.div>

          <motion.div
            className="hero-finance-panel hero-finance-panel-left"
            animate={{ y: [0, 10, 0], rotate: [0, -2, 0] }}
            transition={{
              duration: 6.2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <div className="hero-panel-token" />
            <strong>Save smarter</strong>
            <p>Emergency cash that actually earns something.</p>
          </motion.div>

          <motion.div
            className="hero-finance-panel hero-finance-panel-right"
            animate={{ y: [0, -8, 0], rotate: [0, 2.4, 0] }}
            transition={{
              duration: 6.8,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <div className="hero-panel-token" />
            <strong>Invest calmer</strong>
            <p>Broad funds over random hype spirals.</p>
          </motion.div>

          <motion.div
            className="hero-token hero-token-top"
            animate={{ y: [0, -12, 0], x: [0, 6, 0] }}
            transition={{
              duration: 5.4,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <span />
          </motion.div>

          <motion.div
            className="hero-token hero-token-bottom"
            animate={{ y: [0, 10, 0], x: [0, -8, 0] }}
            transition={{
              duration: 5.8,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <span />
          </motion.div>
        </motion.div>
      </div>

      <div className="landing-scroll-cue" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </section>
  );
}
