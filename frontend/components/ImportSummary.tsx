import { StatCard } from "./ui/StatCard";
import { ImportResult } from "@/types/crm";

export function ImportSummary({ result }: { result: ImportResult }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard label="Total rows" value={result.totalRows} tone="paper" delayMs={0} />
      <StatCard label="Imported" value={result.totalImported} tone="teal" delayMs={120} />
      <StatCard label="Skipped" value={result.totalSkipped} tone="coral" delayMs={240} />
    </div>
  );
}