"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Loading } from "@/components/ui/loading";
import { useApi } from "@/hooks/use-api";
import type { Pagination as PaginationInfo, ReturnRequest } from "@/types/return-request";
import { Pagination } from "./pagination";
import { RequestFilters } from "./request-filters";
import { RequestTable } from "./request-table";

/** The address holds the search, filters, sorting and page, and the server does the work. */
export function RequestList() {
  const params = useSearchParams();
  const query = params.toString();
  const { data, error, isLoading, reload } = useApi<{ data: ReturnRequest[]; pagination: PaginationInfo }>(
    `/api/requests${query && `?${query}`}`,
  );

  const changeQuery = useCallback((changes: Record<string, string>, history: "push" | "replace" = "push") => {
    // Read from the address, not from this render, so a delayed search keeps newer filters.
    const next = new URLSearchParams(window.location.search);
    // Any change but a page change gives a different list, so it starts from page 1.
    next.delete("page");
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    const address = next.size ? `/?${next}` : "/";
    // Next.js keeps useSearchParams in step with these browser calls.
    if (history === "push") window.history.pushState(null, "", address);
    else window.history.replaceState(null, "", address);
  }, []);
  const clearFilters = () => window.history.pushState(null, "", "/");
  const isFiltered = ["search", "status", "reason"].some((name) => params.has(name));

  return (
    <div className="space-y-4">
      <RequestFilters params={params} onChange={changeQuery} />
      {error && !isLoading && (
        <ErrorMessage error={error}>
          <Button variant="secondary" onClick={reload}>
            Try again
          </Button>
          {query && (
            <Button variant="secondary" onClick={clearFilters}>
              Clear search and filters
            </Button>
          )}
        </ErrorMessage>
      )}
      {!data && isLoading && <Loading label="Loading requests" />}
      {data && (
        <div aria-busy={isLoading} className={`space-y-4 transition-opacity ${isLoading ? "opacity-50" : ""}`}>
          {data.data.length > 0 ? (
            <RequestTable requests={data.data} />
          ) : (
            <EmptyList
              isPastEnd={data.pagination.total > 0}
              isFiltered={isFiltered}
              onClear={clearFilters}
              onFirstPage={() => changeQuery({})}
            />
          )}
          <Pagination {...data.pagination} onPage={(page) => changeQuery({ page: String(page) })} />
        </div>
      )}
    </div>
  );
}

function EmptyList({
  isPastEnd,
  isFiltered,
  onClear,
  onFirstPage,
}: {
  isPastEnd: boolean;
  isFiltered: boolean;
  onClear: () => void;
  onFirstPage: () => void;
}) {
  let message = "There are no requests on the desk yet.";
  let action = <ButtonLink href="/requests/new">Raise a request</ButtonLink>;
  if (isPastEnd) {
    message = "This page is past the end of the list.";
    action = <Button onClick={onFirstPage}>Go to the first page</Button>;
  } else if (isFiltered) {
    message = "No requests match this search and these filters.";
    action = <Button onClick={onClear}>Clear search and filters</Button>;
  }
  return (
    <div className="border border-line bg-sheet px-4 py-12 text-center">
      <p className="mb-4 text-lg">{message}</p>
      {action}
    </div>
  );
}
