import { RiSearchLine, RiTimeLine } from "@remixicon/react";
import { useEffect, useRef } from "react";
import { CONTROL } from "@/components/ui/field";
import { REASON_LABELS, WAITING_LIMIT_DAYS } from "@/constants/return-request";

const SEARCH_DELAY_MS = 300;

const SORT_LABELS = {
  "createdAt:desc": "Newest first",
  "createdAt:asc": "Oldest first",
  "updatedAt:desc": "Recently updated",
  "customerName:asc": "Customer A to Z",
  "itemName:asc": "Item A to Z",
  "orderNumber:asc": "Order number",
  "status:asc": "Status",
};

type OnChange = (changes: Record<string, string>, history?: "push" | "replace") => void;

export function RequestFilters({ params, onChange }: { params: URLSearchParams; onChange: OnChange }) {
  const sort = `${params.get("sort") ?? "createdAt"}:${params.get("order") ?? "desc"}`;
  const isWaitingOnly = params.has("waitingOverDays");
  return (
    <div className="grid grid-cols-2 gap-2 px-4 py-4 xl:gap-3 xl:px-6 lg:grid-cols-[1fr_auto_auto_auto]">
      <SearchBox
        value={params.get("search") ?? ""}
        // Replaces the address, so Back does not step through every pause in typing.
        onSearch={(search) => onChange({ search }, "replace")}
      />
      <button
        type="button"
        aria-pressed={isWaitingOnly}
        onClick={() => onChange({ waitingOverDays: isWaitingOnly ? "" : String(WAITING_LIMIT_DAYS) })}
        className={`${CONTROL} col-span-2 flex cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:ring-1 aria-pressed:ring-brand lg:col-span-1`}
      >
        <RiTimeLine aria-hidden className="size-4.5" />
        Waiting over {WAITING_LIMIT_DAYS} days
      </button>
      <Select
        label="Reason"
        value={params.get("reason") ?? ""}
        options={{ "": "All reasons", ...REASON_LABELS }}
        onChange={(reason) => onChange({ reason })}
      />
      <Select
        label="Sort by"
        value={sort}
        options={SORT_LABELS}
        onChange={(value) => {
          const [field, order] = value.split(":");
          onChange({ sort: field, order });
        }}
      />
    </div>
  );
}

/** Waits until typing pauses before searching. */
function SearchBox({ value, onSearch }: { value: string; onSearch: (term: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastSearch = useRef(value);

  useEffect(() => {
    // The address changed some other way, such as Back or Clear, so show what it says now.
    if (value !== lastSearch.current && input.current) {
      clearTimeout(timer.current);
      input.current.value = value;
      lastSearch.current = value;
    }
  }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function searchSoon(text: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const term = text.trim();
      if (term === lastSearch.current) return;
      lastSearch.current = term;
      onSearch(term);
    }, SEARCH_DELAY_MS);
  }

  return (
    <label className="relative col-span-2 lg:col-span-1">
      <span className="sr-only">Search</span>
      <RiSearchLine aria-hidden className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-ink-soft" />
      <input
        ref={input}
        type="search"
        defaultValue={value}
        maxLength={200}
        placeholder="Customer, phone, item or order"
        className={`${CONTROL} pl-11`}
        onChange={(event) => searchSoon(event.target.value)}
      />
    </label>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <select aria-label={label} className={`${CONTROL} pr-9`} value={value} onChange={(event) => onChange(event.target.value)}>
      {Object.entries(options).map(([option, text]) => (
        <option key={option} value={option}>
          {text}
        </option>
      ))}
    </select>
  );
}
