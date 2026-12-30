import { STATUS_LABELS, STATUSES, type Status } from "@/constants/return-request";
import type { StatusCounts } from "@/types/return-request";
import { STATUS_STYLES } from "./status-styles";

/** Folder tabs on top of the list. Each shows how many requests are waiting behind it. */
export function StatusTabs({
  current,
  counts,
  onChange,
}: {
  current: string;
  counts?: StatusCounts;
  onChange: (status: string) => void;
}) {
  const total = counts && Object.values(counts).reduce((sum, count) => sum + count, 0);
  return (
    <div role="group" aria-label="Status" className="flex gap-1 overflow-x-auto">
      <Tab label="All" count={total} solid="bg-brand" isCurrent={current === ""} onClick={() => onChange("")} />
      {STATUSES.map((status: Status) => (
        <Tab
          key={status}
          label={STATUS_LABELS[status]}
          count={counts?.[status]}
          solid={STATUS_STYLES[status].solid}
          isCurrent={current === status}
          onClick={() => onChange(status)}
        />
      ))}
    </div>
  );
}

function Tab({
  label,
  count,
  solid,
  isCurrent,
  onClick,
}: {
  label: string;
  count?: number;
  solid: string;
  isCurrent: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={isCurrent}
      onClick={onClick}
      className={`relative flex min-h-12 shrink-0 cursor-pointer items-center gap-2 overflow-hidden rounded-t-xl px-4 font-semibold -outline-offset-3 ${
        isCurrent ? "bg-sheet" : "text-ink-soft hover:bg-sheet/60 hover:text-ink"
      }`}
    >
      {/* The coloured edge: full strength on the chosen tab. */}
      <span aria-hidden className={`absolute inset-x-0 top-0 h-1 ${solid} ${isCurrent ? "" : "opacity-35"}`} />
      {label}
      <span className={`min-w-5 text-sm tabular-nums ${isCurrent ? "text-ink" : ""}`}>{count ?? ""}</span>
    </button>
  );
}
