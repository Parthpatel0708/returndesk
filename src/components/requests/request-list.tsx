"use client";

import { RiFileSearchLine, RiInboxLine } from "@remixicon/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorMessage } from "@/components/ui/error-message";
import { useApi } from "@/hooks/use-api";
import { rememberListAddress } from "@/hooks/use-list-address";
import type { RequestPage } from "@/types/return-request";
import { ActiveFilters, isFiltered, NO_FILTERS } from "./active-filters";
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
  useEffect(() => rememberListAddress(query ? `/?${query}` : "/"), [query]);

  return (
    <>
      <div className="bg-brand">
        <div className="page flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2.5">
          <h1 className="text-2xl">Return requests</h1>
          <StatusTabs
            current={params.get("status") ?? ""}
            counts={data?.statusCounts}
            onChange={(status) => changeQuery({ status })}
          />
        </div>
      </div>
      <div className="page py-4">
        <div className="rounded-2xl border border-line bg-sheet">
          <RequestFilters params={params} onChange={changeQuery} />
          <ActiveFilters params={params} onChange={changeQuery} />
          {error && !isLoading && (
            <div className="px-4 pb-4">
              <ErrorMessage error={error}>
                <Button variant="secondary" onClick={reload}>
                  Try again
                </Button>
                {query && (
                  <Button variant="secondary" onClick={() => window.history.pushState(null, "", "/")}>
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
                  isFiltered={isFiltered(params)}
                  onClear={() => changeQuery(NO_FILTERS)}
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
        Try a different spelling, or take off a filter.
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
