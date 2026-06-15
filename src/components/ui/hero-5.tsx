import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";

interface FeatureAction {
  label: string;
  href: string;
}

export interface Hero5Feature {
  id: string;
  title: string;
  imageUrl: string;
  href: string;
  eyebrow: string;
  summary: string;
  actions: FeatureAction[];
}

interface Hero5Props {
  title: ReactNode;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  features: Hero5Feature[];
  className?: string;
}

export function Hero5({
  title,
  subtitle,
  ctaLabel,
  ctaHref,
  features,
  className,
}: Hero5Props) {
  return (
    <section className={cn("hero-five-shell", className)}>
      <motion.div
        className="hero-five-intro"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        <div className="hero-five-copy">
          <h2>{title}</h2>
          <p>{subtitle}</p>
          <ButtonLink to={ctaHref} variant="secondary" size="lg">
            {ctaLabel}
          </ButtonLink>
        </div>
      </motion.div>

      <div className="hero-five-rail-hint">
        Scroll right to see more topics
      </div>

      <div className="hero-five-grid">
        {features.map((feature, index) => (
          <motion.article
            key={feature.id}
            className="hero-five-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: index * 0.06, ease: "easeOut" }}
            whileHover={{ y: -6, scale: 1.015 }}
          >
            <div className="hero-five-card-image-wrap">
              <img
                src={feature.imageUrl}
                alt={feature.title}
                className="hero-five-card-image"
                loading="lazy"
              />
              <div className="hero-five-card-overlay" aria-hidden="true" />
              <span className="hero-five-card-tag">{feature.eyebrow}</span>
            </div>

            <div className="hero-five-card-body">
              <Link to={feature.href} className="hero-five-card-link">
                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.summary}</p>
                </div>
                <span className="hero-five-card-arrow">
                  <ArrowUpRight size={18} />
                </span>
              </Link>

              <div className="hero-five-card-actions">
                {feature.actions.map((action) => (
                  <Link
                    key={`${feature.id}-${action.label}`}
                    to={action.href}
                    className="hero-five-card-pill"
                  >
                    {action.label}
                  </Link>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
