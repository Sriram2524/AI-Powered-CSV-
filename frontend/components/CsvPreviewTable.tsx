"use client";

import { RawCsvRow } from "@/types/crm";

interface CsvPreviewTableProps {
  headers: string[];
  rows: RawCsvRow[];
}

export function CsvPreviewTable({ headers, rows }: CsvPreviewTableProps) {
  const previewRows = rows.slice(0, 50);

  return (
    <div className="animate-fade-up rounded-2xl border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <p className="font-display text-sm font-semibold text-paper">Raw preview</p>
          <p className="font-mono text-xs text-mist">
            {rows.length} row{rows.length === 1 ? "" : "s"} · {headers.length} column
            {headers.length === 1 ? "" : "s"} detected
          </p>
        </div>
        <span className="rounded-full border border-line px-3 py-1 font-mono text-xs text-mist">
          no AI applied yet
        </span>
      </div>

      <div className="scroll-thin max-h-[420px] overflow-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-surface-raised">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap border-b border-line px-4 py-3 font-mono text-xs font-medium uppercase tracking-wide text-mist"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewRows.map((row, i) => (
              <tr
                key={i}
                className="border-b border-line/60 transition-colors hover:bg-surface-raised/60"
                style={{ animation: `fade-up 0.35s ease-out ${Math.min(i, 12) * 0.03}s both` }}
              >
                {headers.map((header) => (
                  <td key={header} className="whitespace-nowrap px-4 py-3 text-paper/90">
                    {row[header] || <span className="text-mist">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rows.length > previewRows.length && (
        <p className="border-t border-line px-5 py-3 font-mono text-xs text-mist">
          Showing first {previewRows.length} of {rows.length} rows
        </p>
      )}
    </div>
  );
}