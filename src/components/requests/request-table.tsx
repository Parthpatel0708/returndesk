import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { REASON_LABELS } from "@/constants/return-request";
import { formatDate } from "@/lib/format";
import type { ReturnRequest } from "@/types/return-request";
import { Avatar } from "./avatar";
import { StatusBadge } from "./status-badge";

/** A table on wide screens. On narrow ones each row stacks, so nothing scrolls sideways. */
export function RequestTable({ requests }: { requests: ReturnRequest[] }) {
  return (
    <table className="w-full text-left max-md:block">
      <thead className="text-sm text-ink-soft max-md:sr-only">
        <tr>
          {["Customer", "Item", "Reason", "Status", "Raised"].map((heading) => (
            <th key={heading} scope="col" className="px-4 pt-1 pb-2 font-medium">
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-md:block">
        {requests.map((request) => (
          <tr
            key={request.reference}
            className="relative border-t border-line hover:bg-canvas/60 max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-3 max-md:gap-y-2 max-md:p-4 md:*:px-4 md:*:py-3.5"
          >
            <td className="max-md:col-span-2">
              <div className="flex items-center gap-3">
                <Avatar name={request.customerName} />
                <div>
                  <div className="font-semibold wrap-anywhere">{request.customerName}</div>
                  {/* The link's ::after covers the row, so the whole row can be clicked. */}
                  <Link
                    href={`/requests/${request.reference}`}
                    className="font-medium text-brand tabular-nums after:absolute after:inset-0"
                  >
                    {request.reference}
                  </Link>
                </div>
              </div>
            </td>
            <td className="max-md:col-span-2">
              <div className="wrap-anywhere">
                {request.itemName}
                {request.quantity > 1 && <span className="text-ink-soft"> × {request.quantity}</span>}
              </div>
              <div className="text-sm wrap-anywhere text-ink-soft tabular-nums">{request.orderNumber}</div>
            </td>
            <td className="max-md:hidden">{REASON_LABELS[request.reason]}</td>
            <td>
              <StatusBadge status={request.status} />
            </td>
            <td className="whitespace-nowrap text-ink-soft max-md:self-center max-md:text-sm">
              {formatDate(request.createdAt)}
            </td>
            <td className="text-sm text-ink-soft max-md:col-span-2 md:hidden">
              Reason: {REASON_LABELS[request.reason]}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function RequestTableSkeleton() {
  return (
    <div role="status" className="rounded-2xl bg-sheet pb-2">
      <span className="sr-only">Loading requests</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex items-center gap-3 border-t border-line px-4 py-3.5 first-of-type:border-t-0">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}
