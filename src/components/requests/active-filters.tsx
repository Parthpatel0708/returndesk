import { RiCloseLine } from "@remixicon/react";
import { REASON_LABELS, STATUS_LABELS, type Reason, type Status } from "@/constants/return-request";

const FILTERS: { name: string; describe: (value: string) => string }[] = [
  { name: "search", describe: (value) => `Search: ${value}` },
  { name: "status", describe: (value) => `Status: ${STATUS_LABELS[value as Status] ?? value}` },
  { name: "reason", describe: (value) => `Reason: ${REASON_LABELS[value as Reason] ?? value}` },
  { name: "waitingOverDays", describe: (value) => `Waiting over ${value} days` },
];

export const isFiltered = (params: URLSearchParams) => FILTERS.some(({ name }) => params.has(name));

/** Changes that take every filter off and leave the sorting alone. */
export const NO_FILTERS = Object.fromEntries(FILTERS.map(({ name }) => [name, ""]));

/** Every filter that is on, each with its own way off. */
export function ActiveFilters({
  params,
  onChange,
}: {
  params: URLSearchParams;
  onChange: (changes: Record<string, string>) => void;
}) {
  if (!isFiltered(params)) return null;
  return (
    <div role="group" aria-label="Filters in use" className="flex flex-wrap items-center gap-2 px-4 pb-4 xl:px-6">
      {FILTERS.filter(({ name }) => params.has(name)).map(({ name, describe }) => {
        const text = describe(params.get(name) ?? "");
        return (
          <button
            key={name}
            type="button"
            aria-label={`Remove filter ${text}`}
            onClick={() => onChange({ [name]: "" })}
            className="flex min-h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-control pr-2.5 pl-3.5 text-sm font-medium hover:border-ink"
          >
            <span className="truncate">{text}</span>
            <RiCloseLine aria-hidden className="size-4 shrink-0" />
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => onChange(NO_FILTERS)}
        className="min-h-9 cursor-pointer rounded px-2 text-sm font-semibold text-link underline"
      >
        Clear all
      </button>
    </div>
  );
}
