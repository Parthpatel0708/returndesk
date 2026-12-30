"use client";

import { RiFileSearchLine, RiInboxLine } from "@remixicon/react";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorMessage } from "@/components/ui/error-message";
import { useApi } from "@/hooks/use-api";
import type { RequestPage } from "@/types/return-request";
import { Pagination } from "./pagination";
import { RequestFilters } from "./request-filters";
import { RequestTable, RequestTableSkeleton } from "./request-table";
import { StatusTabs } from "./status-tabs";

/** The address holds the search, filters, sorting and page, and the server does the work. */
export function RequestList() {
  const params = useSearchParams();
  const query = params.toString();
  const { data, error, isLoading, reload } = useApi<RequestPage>(`/api/requests${query && `?${query}`}`);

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
    <>
      <div className="bg-brand">
        <div className="page pt-8 pb-14 sm:pt-10">
          <h1 className="mb-5 text-[2rem] sm:text-[2.5rem]">Return requests</h1>
          <StatusTabs
            current={params.get("status") ?? ""}
            counts={data?.statusCounts}
            onChange={(status) => changeQuery({ status })}
          />
        </div>
      </div>
      {/* Pulled up so the list sits over the edge of the yellow band. */}
      <div className="page -mt-9 pb-10">
        <div className="rounded-2xl border border-line bg-sheet">
          <RequestFilters params={params} onChange={changeQuery} />
          {error && !isLoading && (
            <div className="px-4 pb-4">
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
            </div>
          )}
          {!data && isLoading && <RequestTableSkeleton />}
          {data && (
            <div aria-busy={isLoading} className={`transition-opacity ${isLoading ? "opacity-50" : ""}`}>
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
      </div>
    </>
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
  if (isPastEnd) {
    return (
      <EmptyState
        icon={RiFileSearchLine}
        title="This page is past the end of the list"
        action={<Button onClick={onFirstPage}>Go to the first page</Button>}
      />
    );
  }
  if (isFiltered) {
    return (
      <EmptyState
        icon={RiFileSearchLine}
        title="No requests match"
        action={<Button onClick={onClear}>Clear search and filters</Button>}
      >
        Try a different spelling, or widen the status and reason.
      </EmptyState>
    );
  }
  return (
    <EmptyState
      icon={RiInboxLine}
      title="The desk is clear"
      action={<ButtonLink href="/requests/new">Raise a request</ButtonLink>}
    >
      New return requests will appear here.
    </EmptyState>
  );
}
