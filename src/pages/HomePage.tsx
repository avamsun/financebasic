import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useMemo, useRef } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { GooeyText } from "@/components/ui/gooey-text-morphing";
import { Hero5, type Hero5Feature } from "@/components/ui/hero-5";
import { gameCatalog, learningModules } from "@/data/content";
import { useProgress } from "@/context/ProgressContext";
import {
  isApplicationUnlocked,
  isGameUnlocked,
  isModuleUnlocked,
} from "@/lib/progress";

const financeCards = [
  {
    id: "budgeting",
    eyebrow: "Budgeting",
    title: "Budgeting",
    summary: "Plan your month before random taps do it for you.",
    imageUrl:
      "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=1200&q=80",
    moduleId: "budget-basics",
    learnTo: "/learn/budget-basics",
    gameTo: "/play/budget-blitz",
    applyTo: "/apply/budget-basics",
  },
  {
    id: "saving",
    eyebrow: "Saving",
    title: "Saving",
    summary: "See why a HYSA feels way better than sleepy savings.",
    imageUrl:
      "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=1200&q=80",
    moduleId: "save-smarter",
    learnTo: "/learn/save-smarter",
    gameTo: "/play/cash-crossing",
    applyTo: "/apply/save-smarter",
  },
  {
    id: "credit",
    eyebrow: "Credit vs Debit",
    title: "Credit vs Debit",
    summary: "Learn when credit helps, when debit helps, and how debt starts.",
    imageUrl:
      "https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&w=1200&q=80",
    moduleId: "credit-debt",
    learnTo: "/learn/credit-debt",
    gameTo: "/play/credit-maze",
    applyTo: "/apply/credit-debt",
  },
  {
    id: "investing",
    eyebrow: "Investing",
    title: "Investing",
    summary: "Start broad, stay calm, and stop chasing random hype.",
    imageUrl:
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80",
    moduleId: "investing-101",
    learnTo: "/learn/investing-101",
    gameTo: "/play/etf-drift",
    applyTo: "/apply/investing-101",
  },
  {
    id: "retirement",
    eyebrow: "Roth IRA & 401K",
    title: "Roth IRA & 401K",
    summary: "Choose the tax lane that fits your current life setup.",
    imageUrl:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    moduleId: "retirement-basics",
    learnTo: "/learn/retirement-basics",
    gameTo: "/play/retirement-rally",
    applyTo: "/apply/retirement-basics",
  },
] as const;

export function HomePage() {
  const { progress } = useProgress();
  const directoryRef = useRef<HTMLElement | null>(null);

  const nextModule =
    learningModules.find(
      (module) =>
        !progress.completedModules.includes(module.id) &&
        isModuleUnlocked(learningModules, module.id, progress),
    ) ?? learningModules[0];

  const nextRoute = `/learn/${nextModule.id}`;

  const featureCards = useMemo<Hero5Feature[]>(() => {
    return financeCards.map((card) => {
      const module = learningModules.find((entry) => entry.id === card.moduleId);
      const game = module
        ? gameCatalog.find((entry) => entry.id === module.gameId)
        : undefined;

      const gameLink = game ? game.route : card.gameTo;
      const gameReady = game ? isGameUnlocked(game, progress) : true;
      const applyReady = module
        ? isApplicationUnlocked(module.id, progress, learningModules, gameCatalog)
        : false;

      return {
        id: card.id,
        title: card.title,
        imageUrl: card.imageUrl,
        href: card.learnTo,
        eyebrow: card.eyebrow,
        summary: card.summary,
        actions: [
          { label: "Learn", href: card.learnTo },
          { label: "Play", href: gameReady ? gameLink : card.learnTo },
          {
            label: "Apply",
            href: applyReady ? card.applyTo : card.learnTo,
          },
        ],
      };
    });
  }, [progress]);

  const scrollToDirectory = () => {
    directoryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <motion.div
      className="finance-reference-home"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <section className="finance-gooey-hero">
        <div className="finance-gooey-orb finance-gooey-orb-left" aria-hidden="true" />
        <div className="finance-gooey-orb finance-gooey-orb-right" aria-hidden="true" />

        <div className="finance-gooey-hero-inner">
          <motion.div
            className="finance-gooey-copy"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <div className="finance-gooey-badge">
              <span>Finance Basics</span>
            </div>

            <h1 className="finance-gooey-headline-stack">
              <GooeyText
                texts={["Finance", "Is", "Fun", "And", "Easy"]}
                morphTime={1}
                cooldownTime={0.25}
                className="finance-gooey-headline-wrap"
                textClassName="finance-gooey-headline"
              />
            </h1>

            <p className="finance-gooey-subtitle">
              Learn personal finance through games, interaction, and real-world
              simulations.
            </p>

            <div className="finance-gooey-actions">
              <ButtonLink to={nextRoute} variant="primary" size="lg">
                Start Learning
              </ButtonLink>
              <Button onClick={scrollToDirectory} variant="secondary" size="lg">
                Play Games
              </Button>
            </div>
          </motion.div>

        </div>

        <button
          type="button"
          className="finance-gooey-scroll"
          onClick={scrollToDirectory}
          aria-label="Scroll to finance topics"
        >
          <ArrowDown size={18} />
        </button>
      </section>

      <section ref={directoryRef} className="finance-directory-band">
        <Hero5
          title={
            <>
              Explore the money topics that make
              <br />
              your future look easier.
            </>
          }
          subtitle="Jump into short lessons, game-like practice, and a real-life next move without the textbook energy."
          ctaLabel="Open Your Next Topic"
          ctaHref={nextRoute}
          features={featureCards}
        />
      </section>
    </motion.div>
  );
}
