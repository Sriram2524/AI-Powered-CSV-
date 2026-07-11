"use client";

import { useEffect, useState } from "react";

interface StatCardProps {
  label: string;
  value: number;
  tone?: "teal" | "coral" | "paper";
  delayMs?: number;
}

function useCountUp(target: number, durationMs = 800, delayMs = 0) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf: number;
    let start: number | null = null;

    const timeout = setTimeout(() => {
      const step = (timestamp: number) => {
        if (start === null) start = timestamp;
        const progress = Math.min((timestamp - start) / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(eased * target));
        if (progress < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delayMs);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [target, durationMs, delayMs]);

  return value;
}

const TONE_STYLES = {
  teal: "text-teal",
  coral: "text-coral",
  paper: "text-paper",
};

export function StatCard({ label, value, tone = "paper", delayMs = 0 }: StatCardProps) {
  const animatedValue = useCountUp(value, 900, delayMs);

  return (
    <div className="animate-fade-up rounded-2xl border border-line bg-surface px-6 py-5" style={{ animationDelay: `${delayMs}ms` }}>
      <p className="font-mono text-xs uppercase tracking-wider text-mist">{label}</p>
      <p className={`mt-2 font-display text-4xl font-semibold tabular-nums ${TONE_STYLES[tone]}`}>
        {animatedValue}
      </p>
    </div>
  );
}