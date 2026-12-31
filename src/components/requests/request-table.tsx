import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { REASON_LABELS } from "@/constants/return-request";
import { formatDate, formatShortDate } from "@/lib/format";
import type { ReturnRequest } from "@/types/return-request";
import { Avatar } from "./avatar";
import { StatusBadge } from "./status-badge";
import { WaitingTime } from "./waiting-time";

/** One line for each request on wide screens, and a short card on narrow ones. */
export function RequestTable({ requests }: { requests: ReturnRequest[] }) {
  return (
    <>
      <table className="w-full text-left text-[0.9375rem] max-lg:hidden">
        <thead className="text-sm text-ink-soft">
          <tr className="border-t border-line">
            {["Reference", "Customer", "Item", "Order", "Reason", "Status", "Raised", "Waiting"].map((heading) => (
              <th key={heading} scope="col" className="px-2 py-3 font-medium first:pl-4 last:pr-4 xl:px-3.5 xl:first:pl-6 xl:last:pr-6">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr
              key={request.reference}
              className="relative h-14 border-t border-line hover:bg-canvas/60 *:px-2 *:first:pl-4 *:last:pr-4 xl:h-16 xl:*:px-3.5 xl:*:first:pl-6 xl:*:last:pr-6"
            >
              <td>
                {/* The link's ::after covers the row, so the whole row can be clicked. */}
                <Link
                  href={`/requests/${request.reference}`}
                  className="font-medium whitespace-nowrap text-link tabular-nums after:absolute after:inset-0"
                >
                  {request.reference}
                </Link>
              </td>
              {/* max-w-0 with a share of the width lets a long name shorten instead of wrapping. */}
              <td className="w-[21%] max-w-0 font-semibold" title={request.customerName}>
                <div className="flex items-center gap-3">
                  <div className="max-xl:hidden">
                    <Avatar name={request.customerName} />
                  </div>
                  <span className="truncate">{request.customerName}</span>
                </div>
              </td>
              <td className="w-[26%] max-w-0 truncate" title={request.itemName}>
                {request.quantity > 1 && <span className="text-ink-soft">{request.quantity} × </span>}
                {request.itemName}
              </td>
              <td className="max-w-36 truncate tabular-nums" title={request.orderNumber}>
                {request.orderNumber}
              </td>
              <td className="whitespace-nowrap">{REASON_LABELS[request.reason]}</td>
              <td>
                <StatusBadge status={request.status} />
              </td>
              <td className="whitespace-nowrap text-ink-soft" title={formatDate(request.createdAt)}>
                {formatShortDate(request.createdAt)}
              </td>
              <td className="whitespace-nowrap">
                <WaitingTime request={request} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="lg:hidden">
        {requests.map((request) => (
          <li key={request.reference} className="relative border-t border-line space-y-1 px-4 py-3.5 hover:bg-canvas/60">
            <div className="flex items-center justify-between gap-3">
              <span className="truncate font-semibold">{request.customerName}</span>
              <StatusBadge status={request.status} />
            </div>
            <p className="truncate text-[0.9375rem]">
              {request.quantity > 1 && `${request.quantity} × `}
              {request.itemName}
            </p>
            <div className="flex justify-between gap-3 text-sm text-ink-soft">
              <span className="truncate">
                <Link
                  href={`/requests/${request.reference}`}
                  className="mr-2 font-medium text-link tabular-nums after:absolute after:inset-0"
                >
                  {request.reference}
                </Link>
                {REASON_LABELS[request.reason]}
              </span>
              <span className="shrink-0">
                <WaitingTime request={request} />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function RequestTableSkeleton() {
  return (
    <div role="status" className="pb-2">
      <span className="sr-only">Loading requests</span>
      {Array.from({ length: 10 }, (_, index) => (
        <div key={index} className="flex h-14 items-center gap-6 border-t border-line px-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}
