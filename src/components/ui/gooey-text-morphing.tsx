import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";

interface GooeyTextProps {
  texts: string[];
  morphTime?: number;
  cooldownTime?: number;
  className?: string;
  textClassName?: string;
}

export function GooeyText({
  texts,
  morphTime = 1,
  cooldownTime = 0.25,
  className,
  textClassName,
}: GooeyTextProps) {
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);
  const filterId = useId().replace(/:/g, "");

  useEffect(() => {
    if (texts.length <= 1) {
      return;
    }

    let textIndex = texts.length - 1;
    let time = new Date();
    let morph = 0;
    let cooldown = cooldownTime;
    let animationFrame = 0;

    const text1 = text1Ref.current;
    const text2 = text2Ref.current;

    if (!text1 || !text2) {
      return;
    }

    const setMorph = (fraction: number) => {
      const nextFraction = Math.max(fraction, 0.0001);
      text2.style.filter = `blur(${Math.min(8 / nextFraction - 8, 100)}px)`;
      text2.style.opacity = `${Math.pow(nextFraction, 0.4) * 100}%`;

      const previousFraction = Math.max(1 - fraction, 0.0001);
      text1.style.filter = `blur(${Math.min(8 / previousFraction - 8, 100)}px)`;
      text1.style.opacity = `${Math.pow(previousFraction, 0.4) * 100}%`;
    };

    const doCooldown = () => {
      morph = 0;
      text2.style.filter = "";
      text2.style.opacity = "100%";
      text1.style.filter = "";
      text1.style.opacity = "0%";
    };

    const doMorph = () => {
      morph -= cooldown;
      cooldown = 0;
      let fraction = morph / morphTime;

      if (fraction > 1) {
        cooldown = cooldownTime;
        fraction = 1;
      }

      setMorph(fraction);
    };

    const syncText = () => {
      text1.textContent = texts[textIndex % texts.length] ?? "";
      text2.textContent = texts[(textIndex + 1) % texts.length] ?? "";
    };

    const animate = () => {
      animationFrame = window.requestAnimationFrame(animate);
      const newTime = new Date();
      const shouldIncrementIndex = cooldown > 0;
      const delta = (newTime.getTime() - time.getTime()) / 1000;
      time = newTime;

      cooldown -= delta;

      if (cooldown <= 0) {
        if (shouldIncrementIndex) {
          textIndex = (textIndex + 1) % texts.length;
          syncText();
        }
        doMorph();
      } else {
        doCooldown();
      }
    };

    textIndex = texts.length - 1;
    syncText();
    doCooldown();
    animate();

    return () => {
      window.cancelAnimationFrame(animationFrame);
    };
  }, [cooldownTime, morphTime, texts]);

  if (texts.length === 1) {
    return (
      <div className={cn("gooey-hero-text-wrap", className)}>
        <div className="gooey-hero-text-stage gooey-hero-text-stage-static">
          <span className={cn("gooey-hero-text gooey-hero-text-static", textClassName)}>
            {texts[0]}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("gooey-hero-text-wrap", className)}>
      <svg className="gooey-hero-filter" aria-hidden="true" focusable="false">
        <defs>
          <filter id={filterId}>
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>

      <div
        className="gooey-hero-text-stage"
        style={{ filter: `url(#${filterId})` }}
      >
        <span ref={text1Ref} className={cn("gooey-hero-text", textClassName)} />
        <span ref={text2Ref} className={cn("gooey-hero-text", textClassName)} />
      </div>
    </div>
  );
}
