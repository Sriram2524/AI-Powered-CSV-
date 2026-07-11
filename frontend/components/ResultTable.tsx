"use client";

import { useState } from "react";
import { CRM_FIELD_LABELS, CrmRecord, SkippedRecord } from "@/types/crm";
import { StatusBadge, SkippedBadge } from "./ui/Badge";

interface ResultTableProps {
  records: CrmRecord[];
  skippedRecords: SkippedRecord[];
}

const DISPLAY_FIELDS: (keyof CrmRecord)[] = [
  "name",
  "email",
  "mobile_without_country_code",
  "city",
  "crm_status",
  "data_source",
  "crm_note",
];

export function ResultTable({ records, skippedRecords }: ResultTableProps) {
  const [tab, setTab] = useState<"imported" | "skipped">("imported");

  return (
    <div className="animate-fade-up rounded-2xl border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <p className="font-display text-sm font-semibold text-paper">CRM-ready records</p>
        <div className="flex gap-1 rounded-full border border-line bg-surface-raised p-1">
          <button
            onClick={() => setTab("imported")}
            className={`rounded-full px-4 py-1.5 font-mono text-xs transition-colors ${
              tab === "imported" ? "bg-teal text-ink" : "text-mist hover:text-paper"
            }`}
          >
            Imported ({records.length})
          </button>
          <button
            onClick={() => setTab("skipped")}
            className={`rounded-full px-4 py-1.5 font-mono text-xs transition-colors ${
              tab === "skipped" ? "bg-coral text-ink" : "text-mist hover:text-paper"
            }`}
          >
            Skipped ({skippedRecords.length})
          </button>
        </div>
      </div>

      <div className="scroll-thin max-h-[480px] overflow-auto">
        {tab === "imported" ? (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-surface-raised">
              <tr>
                {DISPLAY_FIELDS.map((field) => (
                  <th
                    key={field}
                    className="whitespace-nowrap border-b border-line px-4 py-3 font-mono text-xs font-medium uppercase tracking-wide text-mist"
                  >
                    {CRM_FIELD_LABELS[field]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((record, i) => (
                <tr
                  key={i}
                  className="border-b border-line/60 transition-colors hover:bg-surface-raised/60"
                  style={{ animation: `fade-up 0.35s ease-out ${Math.min(i, 12) * 0.03}s both` }}
                >
                  {DISPLAY_FIELDS.map((field) => (
                    <td key={field} className="max-w-[220px] truncate px-4 py-3 text-paper/90">
                      {field === "crm_status" ? (
                        <StatusBadge status={record.crm_status} />
                      ) : (
                        record[field] || <span className="text-mist">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={DISPLAY_FIELDS.length} className="px-4 py-10 text-center text-mist">
                    No records were successfully mapped from this file.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-surface-raised">
              <tr>
                <th className="border-b border-line px-4 py-3 font-mono text-xs font-medium uppercase tracking-wide text-mist">
                  Row
                </th>
                <th className="border-b border-line px-4 py-3 font-mono text-xs font-medium uppercase tracking-wide text-mist">
                  Reason
                </th>
                <th className="border-b border-line px-4 py-3 font-mono text-xs font-medium uppercase tracking-wide text-mist">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {skippedRecords.map((skip, i) => (
                <tr
                  key={i}
                  className="border-b border-line/60"
                  style={{ animation: `fade-up 0.35s ease-out ${Math.min(i, 12) * 0.03}s both` }}
                >
                  <td className="px-4 py-3 font-mono text-paper/90">#{skip.row}</td>
                  <td className="px-4 py-3 text-paper/90">{skip.reason}</td>
                  <td className="px-4 py-3">
                    <SkippedBadge />
                  </td>
                </tr>
              ))}
              {skippedRecords.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-10 text-center text-mist">
                    Nothing was skipped — every row had an email or mobile number.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}