import { useEffect, useRef, useState } from "react";

interface GooeyTextProps {
  texts: string[];
  morphTime?: number;
  cooldownTime?: number;
  className?: string;
  textClassName?: string;
}

export function GooeyText({
  texts,
  morphTime = 1.1,
  cooldownTime = 0.35,
  className,
  textClassName,
}: GooeyTextProps) {
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);
  const animationFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number | undefined>(undefined);
  const textIndexRef = useRef(texts.length - 1);
  const morphRef = useRef(0);
  const cooldownRef = useRef(cooldownTime);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      setReduceMotion(mediaQuery.matches);
    };

    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);

    return () => {
      mediaQuery.removeEventListener("change", syncPreference);
    };
  }, []);

  useEffect(() => {
    const text1 = text1Ref.current;
    const text2 = text2Ref.current;

    if (!text1 || !text2 || texts.length === 0) {
      return;
    }

    const setStaticState = () => {
      const currentText = texts[0] ?? "";
      text1.textContent = currentText;
      text2.textContent = currentText;
      text1.style.opacity = "0";
      text2.style.opacity = "1";
      text1.style.filter = "";
      text2.style.filter = "";
    };

    if (texts.length === 1 || reduceMotion) {
      setStaticState();
      return;
    }

    const setMorphState = (fraction: number) => {
      const safeFraction = Math.max(fraction, 0.0001);
      const inverseFraction = Math.max(1 - fraction, 0.0001);

      text1.style.filter = `blur(${Math.min(5 / inverseFraction - 5, 14)}px)`;
      text2.style.filter = `blur(${Math.min(5 / safeFraction - 5, 14)}px)`;
      text1.style.opacity = `${Math.pow(1 - fraction, 0.62)}`;
      text2.style.opacity = `${Math.pow(fraction, 0.62)}`;
    };

    const setCooldownState = () => {
      morphRef.current = 0;
      text1.style.filter = "";
      text2.style.filter = "";
      text1.style.opacity = "0";
      text2.style.opacity = "1";
    };

    const syncTextContent = () => {
      text1.textContent = texts[textIndexRef.current % texts.length] ?? "";
      text2.textContent =
        texts[(textIndexRef.current + 1) % texts.length] ?? "";
    };

    const animate = (time: number) => {
      animationFrameRef.current = window.requestAnimationFrame(animate);

      if (lastTimeRef.current === undefined) {
        lastTimeRef.current = time;
        syncTextContent();
        setCooldownState();
        return;
      }

      const delta = (time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;
      const wasCoolingDown = cooldownRef.current > 0;

      cooldownRef.current -= delta;

      if (cooldownRef.current <= 0) {
        if (wasCoolingDown) {
          textIndexRef.current += 1;
        }

        morphRef.current -= cooldownRef.current;
        cooldownRef.current = 0;
        let fraction = morphRef.current / morphTime;

        if (fraction > 1) {
          fraction = 1;
          cooldownRef.current = cooldownTime;
        }

        syncTextContent();
        setMorphState(fraction);
      } else {
        syncTextContent();
        setCooldownState();
      }
    };

    textIndexRef.current = texts.length - 1;
    morphRef.current = 0;
    cooldownRef.current = cooldownTime;
    lastTimeRef.current = undefined;
    syncTextContent();
    setCooldownState();
    animationFrameRef.current = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrameRef.current);
    };
  }, [cooldownTime, morphTime, reduceMotion, texts]);

  return (
    <div className={className ?? "gooey-heading"}>
      <div className="gooey-text-stage" aria-label={texts[0] ?? "Finance Basics"}>
        <span ref={text1Ref} className={textClassName ?? "gooey-text-item"} />
        <span ref={text2Ref} className={textClassName ?? "gooey-text-item"} />
      </div>
    </div>
  );
}
