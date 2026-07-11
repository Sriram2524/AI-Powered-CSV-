import { StatusPulseChart } from "./charts/StatusPulseChart";
import { SourceRingsChart } from "./charts/SourceRingsChart";
import { CrmRecord } from "@/types/crm";

export function ResultCharts({ records }: { records: CrmRecord[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <StatusPulseChart records={records} />
      <SourceRingsChart records={records} />
    </div>
  );
}