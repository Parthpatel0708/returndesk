import type { WaitingCounts } from "@/types/dashboard";

/** One column for each age group. The colours go from green to red as the wait gets longer. */
export function WaitingChart({ waiting }: { waiting: WaitingCounts }) {
  const columns = [
    { label: "Up to 3 days", count: waiting.upTo3Days, fill: "bg-approved" },
    { label: "3 to 7 days", count: waiting.upTo7Days, fill: "bg-brand" },
    { label: "7 to 14 days", count: waiting.upTo14Days, fill: "bg-open" },
    { label: "Over 14 days", count: waiting.over14Days, fill: "bg-danger" },
  ];
  const tallest = Math.max(...columns.map((column) => column.count), 1);
  return (
    <ul className="mt-4 grid grid-cols-4 gap-2 text-center">
      {columns.map(({ label, count, fill }) => (
        <li key={label} className="flex flex-col-reverse">
          <span className="min-h-12 pt-2 text-sm text-ink-soft sm:min-h-0 sm:text-[0.9375rem]">
            {label}
          </span>
          <span className="-mx-1 flex h-44 flex-col items-center justify-end border-b border-control/50">
            <span className="mb-1 text-lg font-semibold tabular-nums">
              {count}
            </span>
            <span
              aria-hidden
              className={`w-7/10 max-w-21 rounded-t-lg ${fill}`}
              style={{ height: `${(count / tallest) * 80}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
