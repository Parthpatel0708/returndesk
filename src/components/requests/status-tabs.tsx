import { STATUS_LABELS, STATUSES } from "@/constants/return-request";
import type { StatusCounts } from "@/types/return-request";

/** Each tab shows how many requests are waiting behind it. */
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
  const tabs = [
    { value: "", label: "All", count: total },
    ...STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status], count: counts?.[status] })),
  ];
  return (
    <div role="group" aria-label="Status" className="-mx-1 flex max-w-full gap-1 overflow-x-auto p-1">
      {tabs.map(({ value, label, count }) => (
        <button
          key={value}
          type="button"
          aria-pressed={current === value}
          onClick={() => onChange(value)}
          className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 font-medium hover:bg-white/40 aria-pressed:bg-sheet aria-pressed:shadow-press"
        >
          {label}
          <span className="min-w-4 text-sm tabular-nums">{count ?? ""}</span>
        </button>
      ))}
    </div>
  );
}
