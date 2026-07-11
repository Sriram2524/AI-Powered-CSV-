"use client";

import { useEffect, useMemo, useState } from "react";
import { CrmRecord, CrmStatus } from "@/types/crm";

interface StatusPulseChartProps {
  records: CrmRecord[];
}

const STATUS_ORDER: CrmStatus[] = [
  "GOOD_LEAD_FOLLOW_UP",
  "SALE_DONE",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "",
];

const STATUS_LABEL: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "Follow Up",
  SALE_DONE: "Sale Done",
  DID_NOT_CONNECT: "Did Not Connect",
  BAD_LEAD: "Bad Lead",
  "": "Unclassified",
};

// Mirrors components/ui/Badge.tsx so the chart and the badges never disagree
const STATUS_BAR_COLOR: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "#4FE3C1", // teal
  SALE_DONE: "#4FE3C1", // teal
  DID_NOT_CONNECT: "#8B93B5", // mist
  BAD_LEAD: "#FF8B5E", // coral
  "": "#262E4A", // line
};

export function StatusPulseChart({ records }: StatusPulseChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const rows = useMemo(() => {
    const total = records.length || 1;
    const counts: Record<string, number> = {};
    for (const status of STATUS_ORDER) counts[status] = 0;
    for (const r of records) {
      counts[r.crm_status] = (counts[r.crm_status] ?? 0) + 1;
    }
    return STATUS_ORDER.map((status) => ({
      status,
      count: counts[status] ?? 0,
      pct: Math.round(((counts[status] ?? 0) / total) * 100),
    })).filter((row) => row.count > 0);
  }, [records]);

  const maxCount = Math.max(...rows.map((r) => r.count), 1);

  return (
    <div className="rounded-2xl border border-line bg-surface px-6 py-6">
      <div className="mb-5 flex items-center justify-between">
        <p className="font-display text-sm font-semibold text-paper">Status Pulse</p>
        <span className="font-mono text-[11px] uppercase tracking-wider text-mist">
          {records.length} leads
        </span>
      </div>

      <div className="flex flex-col gap-4">
        {rows.map((row, i) => {
          const widthPct = mounted ? (row.count / maxCount) * 100 : 0;
          const color = STATUS_BAR_COLOR[row.status];
          return (
            <div key={row.status || "unclassified"} className="group">
              <div className="mb-1.5 flex items-baseline justify-between font-mono text-xs">
                <span className="text-mist group-hover:text-paper transition-colors">
                  {STATUS_LABEL[row.status]}
                </span>
                <span className="tabular-nums text-paper/80">
                  {row.count}
                  <span className="text-mist"> · {row.pct}%</span>
                </span>
              </div>

              <div className="relative h-2 overflow-hidden rounded-full bg-line/60">
                <div
                  className="h-full rounded-full transition-[width] ease-out"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: color,
                    transitionDuration: "900ms",
                    transitionDelay: `${i * 110}ms`,
                    boxShadow: mounted ? `0 0 12px 0 ${color}66` : "none",
                  }}
                />
                {/* Traveling glint, echoes the signal-line motif from LoadingState */}
                <div
                  className="absolute inset-y-0 w-8 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  style={{
                    animation: mounted
                      ? `bar-glint 1.6s ease-out ${0.15 + i * 0.11}s 1`
                      : "none",
                  }}
                />
              </div>
            </div>
          );
        })}

        {rows.length === 0 && (
          <p className="py-6 text-center font-mono text-xs text-mist">
            No classified leads yet.
          </p>
        )}
      </div>
    </div>
  );
}