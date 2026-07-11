"use client";

import { useEffect, useMemo, useState } from "react";
import { CRM_FIELD_LABELS, CrmRecord } from "@/types/crm";

interface LoadingStateProps {
  rawHeaders: string[];
}

const CRM_FIELDS = Object.keys(CRM_FIELD_LABELS) as (keyof CrmRecord)[];

const STATUS_MESSAGES = [
  "Reading column headers…",
  "Matching fields to the CRM schema…",
  "Resolving ambiguous columns…",
  "Merging extra emails and numbers into notes…",
  "Validating lead status values…",
  "Almost there…",
];

export function LoadingState({ rawHeaders }: LoadingStateProps) {
  const [statusIndex, setStatusIndex] = useState(0);

  // Show up to 6 raw headers on the left, 6 CRM fields on the right,
  // so every viewer sees a wiring diagram built from their own file.
  const leftItems = useMemo(() => rawHeaders.slice(0, 6), [rawHeaders]);
  const rightItems = useMemo(() => CRM_FIELDS.slice(0, 6), []);

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((i) => (i + 1) % STATUS_MESSAGES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const rowHeight = 46;
  const svgHeight = Math.max(leftItems.length, rightItems.length) * rowHeight + 20;

  return (
    <div className="animate-fade-up rounded-2xl border border-line bg-surface px-6 py-10">
      <div className="mb-8 text-center">
        <p className="font-display text-lg font-semibold text-paper">
          Mapping your columns into GrowEasy CRM fields
        </p>
        <p
          key={statusIndex}
          className="mt-2 animate-fade-up font-mono text-sm text-teal"
        >
          {STATUS_MESSAGES[statusIndex]}
        </p>
      </div>

      <div className="relative mx-auto grid max-w-2xl grid-cols-[1fr_auto_1fr] items-start gap-2">
        {/* Left: raw headers from the user's actual file */}
        <div className="flex flex-col gap-2" style={{ paddingTop: 10 }}>
          {leftItems.map((header, i) => (
            <div
              key={header}
              className="flex h-[38px] items-center justify-end rounded-lg border border-line bg-surface-raised px-3 font-mono text-xs text-mist"
              style={{ animation: `fade-up 0.4s ease-out ${i * 0.08}s both` }}
              title={header}
            >
              <span className="truncate">{header}</span>
            </div>
          ))}
        </div>

        {/* Middle: animated connecting lines */}
        <svg
          width="80"
          height={svgHeight}
          className="overflow-visible"
          aria-hidden="true"
        >
          {leftItems.map((_, i) => {
            const targetIndex = i % rightItems.length;
            const y1 = i * rowHeight + 19 + 10;
            const y2 = targetIndex * rowHeight + 19 + 10;
            return (
              <path
                key={i}
                d={`M 0 ${y1} C 40 ${y1}, 40 ${y2}, 80 ${y2}`}
                fill="none"
                stroke="#4FE3C1"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                className="animate-dash-flow"
                style={{ opacity: 0.5, animationDelay: `${i * 0.1}s` }}
              />
            );
          })}
        </svg>

        {/* Right: clean CRM schema fields */}
        <div className="flex flex-col gap-2" style={{ paddingTop: 10 }}>
          {rightItems.map((field, i) => (
            <div
              key={field}
              className="flex h-[38px] items-center rounded-lg border border-teal/30 bg-teal/10 px-3 font-mono text-xs text-teal"
              style={{ animation: `fade-up 0.4s ease-out ${0.3 + i * 0.08}s both` }}
            >
              {CRM_FIELD_LABELS[field]}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-10 h-1 max-w-2xl overflow-hidden rounded-full bg-line">
        <div className="h-full w-1/4 animate-slide-across rounded-full bg-gradient-to-r from-transparent via-teal to-transparent" />
      </div>
    </div>
  );
}