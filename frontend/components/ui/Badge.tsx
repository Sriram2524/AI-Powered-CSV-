import { CrmStatus } from "@/types/crm";

const STATUS_STYLES: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "bg-teal/15 text-teal border-teal/30",
  SALE_DONE: "bg-teal/15 text-teal border-teal/30",
  DID_NOT_CONNECT: "bg-mist/15 text-mist border-mist/30",
  BAD_LEAD: "bg-coral/15 text-coral border-coral/30",
  "": "bg-line/40 text-mist border-line",
};

const STATUS_LABELS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: "Follow Up",
  DID_NOT_CONNECT: "Did Not Connect",
  BAD_LEAD: "Bad Lead",
  SALE_DONE: "Sale Done",
  "": "Unclassified",
};

export function StatusBadge({ status }: { status: CrmStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-mono font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export function SkippedBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-coral/30 bg-coral/15 px-2.5 py-1 text-xs font-mono font-medium text-coral whitespace-nowrap">
      Skipped
    </span>
  );
}
