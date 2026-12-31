import Link from "next/link";
import { Avatar } from "@/components/requests/avatar";
import { StatusBadge } from "@/components/requests/status-badge";
import { daysSince, formatDays } from "@/lib/format";
import type { ReturnRequest } from "@/types/return-request";

export function LongestWaiting({ requests }: { requests: ReturnRequest[] }) {
  if (requests.length === 0)
    return <p className="mt-4">Nothing has waited too long.</p>;
  return (
    <ul className="mt-4 -mb-3">
      {requests.map((request) => (
        <li
          key={request.reference}
          className="relative grid min-h-16 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-t border-line py-2.5 hover:bg-canvas/60 md:grid-cols-[1.2fr_1.4fr_8rem_5rem]"
        >
          <div className="flex items-center gap-3 max-md:row-span-2">
            <Avatar name={request.customerName} />
            <div className="min-w-0">
              <p className="truncate font-semibold">{request.customerName}</p>
              <Link
                href={`/requests/${request.reference}`}
                className="text-[0.9375rem] font-medium text-link tabular-nums after:absolute after:inset-0"
              >
                {request.reference}
              </Link>
            </div>
          </div>
          <p className="truncate max-md:hidden">
            {request.quantity > 1 && (
              <span className="text-ink-soft">{request.quantity} × </span>
            )}
            {request.itemName}
          </p>
          <div className="max-md:justify-self-end">
            <StatusBadge status={request.status} />
          </div>
          <p className="text-right font-semibold tabular-nums">
            {formatDays(daysSince(request.createdAt))}
          </p>
        </li>
      ))}
    </ul>
  );
}
