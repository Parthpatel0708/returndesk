import { useEffect, useRef } from "react";
import { CONTROL } from "@/components/ui/field";
import { REASON_LABELS, STATUS_LABELS } from "@/constants/return-request";

const SEARCH_DELAY_MS = 300;

const SORT_LABELS = {
  "createdAt:desc": "Newest first",
  "createdAt:asc": "Oldest first",
  "updatedAt:desc": "Recently updated",
  "customerName:asc": "Customer A to Z",
  "status:asc": "Status",
};

type OnChange = (changes: Record<string, string>, history?: "push" | "replace") => void;

export function RequestFilters({ params, onChange }: { params: URLSearchParams; onChange: OnChange }) {
  const sort = `${params.get("sort") ?? "createdAt"}:${params.get("order") ?? "desc"}`;
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_auto_auto_auto]">
      <SearchBox
        value={params.get("search") ?? ""}
        // Replaces the address, so Back does not step through every pause in typing.
        onSearch={(search) => onChange({ search }, "replace")}
      />
      <Select
        label="Status"
        value={params.get("status") ?? ""}
        options={{ "": "All statuses", ...STATUS_LABELS }}
        onChange={(status) => onChange({ status })}
      />
      <Select
        label="Reason"
        value={params.get("reason") ?? ""}
        options={{ "": "All reasons", ...REASON_LABELS }}
        onChange={(reason) => onChange({ reason })}
      />
      <Select
        label="Sort by"
        className="col-span-2 lg:col-span-1"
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
    <label className="col-span-2 lg:col-span-1">
      <span className="mb-1 block text-sm font-medium">Search</span>
      <input
        ref={input}
        type="search"
        defaultValue={value}
        maxLength={200}
        placeholder="Customer, order or reference"
        className={CONTROL}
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
  className,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <select className={CONTROL} value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(options).map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
