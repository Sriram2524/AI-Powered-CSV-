"use client";

import { useEffect, useMemo, useState } from "react";
import { CrmRecord } from "@/types/crm";

interface SourceRingsChartProps {
  records: CrmRecord[];
}

const SOURCE_LABEL: Record<string, string> = {
  leads_on_demand: "Leads On Demand",
  meridian_tower: "Meridian Tower",
  eden_park: "Eden Park",
  varah_swamy: "Varah Swamy",
  sarjapur_plots: "Sarjapur Plots",
  "": "Unattributed",
};

// Cycles through the existing brand accents rather than inventing new ones
const RING_COLORS = ["#4FE3C1", "#FF8B5E", "#7CF3D8", "#C9663F", "#8B93B5", "#EDEFF8"];

const SIZE = 176;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function SourceRingsChart({ records }: SourceRingsChartProps) {
  const [mounted, setMounted] = useState(false);
  const [count, setCount] = useState(0);

  const segments = useMemo(() => {
    const total = records.length || 1;
    const counts: Record<string, number> = {};
    for (const r of records) {
      const key = r.data_source || "";
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([source, cnt], i) => ({
        source,
        count: cnt,
        pct: cnt / total,
        color: RING_COLORS[i % RING_COLORS.length],
      }));
  }, [records]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const target = records.length;
    const duration = 900;
    const start = performance.now();
    let raf: number;
    const step = (t: number) => {
      const progress = Math.min((t - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [mounted, records.length]);

  // Each ring is a distinct arc, offset around the circle in sequence —
  // like tree rings marking where each lead came from.
  let cursor = 0;

  return (
    <div className="rounded-2xl border border-line bg-surface px-6 py-6">
      <div className="mb-5 flex items-center justify-between">
        <p className="font-display text-sm font-semibold text-paper">Source Rings</p>
        <span className="font-mono text-[11px] uppercase tracking-wider text-mist">
          by campaign
        </span>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
          <svg
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="-rotate-90"
          >
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="#262E4A"
              strokeWidth={STROKE}
            />
            {segments.map((seg, i) => {
              const dash = seg.pct * CIRCUMFERENCE;
              const gap = CIRCUMFERENCE - dash;
              const offset = CIRCUMFERENCE * (1 - cursor);
              cursor += seg.pct;
              return (
                <circle
                  key={seg.source || "unattributed"}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={STROKE}
                  strokeLinecap="butt"
                  strokeDasharray={mounted ? `${dash} ${gap}` : `0 ${CIRCUMFERENCE}`}
                  strokeDashoffset={offset}
                  style={{
                    transition: "stroke-dasharray 900ms ease-out",
                    transitionDelay: `${i * 130}ms`,
                  }}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-3xl font-semibold tabular-nums text-paper">
              {count}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-mist">
              total leads
            </span>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2.5">
          {segments.map((seg, i) => (
            <div
              key={seg.source || "unattributed"}
              className="flex items-center justify-between font-mono text-xs opacity-0"
              style={{
                animation: mounted
                  ? `fade-up 0.4s ease-out ${0.2 + i * 0.08}s both`
                  : "none",
              }}
            >
              <span className="flex items-center gap-2 text-mist">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                {SOURCE_LABEL[seg.source] ?? seg.source}
              </span>
              <span className="tabular-nums text-paper/80">
                {seg.count}
                <span className="text-mist"> · {Math.round(seg.pct * 100)}%</span>
              </span>
            </div>
          ))}

          {segments.length === 0 && (
            <p className="py-6 text-center font-mono text-xs text-mist sm:text-left">
              No source data yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
