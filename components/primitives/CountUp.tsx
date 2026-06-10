"use client";

import { useEffect, useRef, useState } from "react";
import { DUR, easeOutPower2, prefersReducedMotion } from "@/lib/motion";

type CountUpProps = {
  label: string;
  value: number | null;
  unit?: string;
};

export function CountUp({ label, value, unit = "" }: CountUpProps) {
  const [display, setDisplay] = useState(value ?? null);
  const ref = useRef<HTMLSpanElement>(null);
  const hasRun = useRef(false);

  useEffect(() => {
    if (value === null || hasRun.current) {
      return;
    }

    if (prefersReducedMotion()) {
      hasRun.current = true;
      requestAnimationFrame(() => setDisplay(value));
      return;
    }

    const node = ref.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasRun.current) {
          return;
        }

        hasRun.current = true;
        const start = performance.now();
        const duration = DUR.section * 1000;

        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          setDisplay(Math.round(value * easeOutPower2(progress)));
          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        };

        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  const text = value === null ? "—" : `${display ?? 0}${unit ? ` ${unit}` : ""}`;
  const reserve = value === null ? 1 : `${value}${unit ? ` ${unit}` : ""}`.length;

  return (
    <div className="count-up">
      <span className="count-up__label">{label}</span>
      <span ref={ref} className="count-up__value" style={{ minWidth: `${reserve}ch` }}>
        {text}
      </span>
    </div>
  );
}
