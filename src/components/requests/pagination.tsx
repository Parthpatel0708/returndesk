import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import type { Pagination as PaginationInfo } from "@/types/return-request";

export function Pagination({
  page,
  pageSize,
  total,
  totalPages,
  onPage,
}: PaginationInfo & { onPage: (page: number) => void }) {
  if (total === 0 || page > totalPages) return null;
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  return (
    <nav
      aria-label="Pages"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 xl:px-6 tabular-nums"
    >
      <p role="status" className="text-ink-soft">
        {first} to {last} of {total}
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <RiArrowLeftSLine aria-hidden className="size-4.5" />
          Previous
        </Button>
        <Button variant="secondary" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Next
          <RiArrowRightSLine aria-hidden className="size-4.5" />
        </Button>
      </div>
    </nav>
  );
}
