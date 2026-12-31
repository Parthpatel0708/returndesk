import { RiTimeLine } from "@remixicon/react";
import { WAITING_LIMIT_DAYS } from "@/constants/return-request";
import { daysSince, formatDays } from "@/lib/format";
import type { ReturnRequest } from "@/types/return-request";

/** How long an unfinished request has been on the desk, marked once it passes the limit. */
export function WaitingTime({ request }: { request: ReturnRequest }) {
  if (request.status === "rejected" || request.status === "completed") {
    return <span className="text-ink-soft">Closed</span>;
  }
  const days = daysSince(request.createdAt);
  if (days <= WAITING_LIMIT_DAYS) return <span>{formatDays(days)}</span>;
  return (
    <span className="inline-flex items-center gap-1 align-bottom font-semibold text-danger-strong">
      <RiTimeLine aria-hidden className="size-4" />
      {formatDays(days)}
    </span>
  );
}
