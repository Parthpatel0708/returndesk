import Link from "next/link";
import { REASON_LABELS } from "@/constants/return-request";
import { formatDate } from "@/lib/format";
import type { ReturnRequest } from "@/types/return-request";
import { StatusBadge } from "./status-badge";

/** A table on wide screens. On narrow ones each row stacks, so nothing scrolls sideways. */
export function RequestTable({ requests }: { requests: ReturnRequest[] }) {
  return (
    <table className="w-full border border-line bg-sheet text-left max-md:block">
      <thead className="border-b-2 border-ink text-sm max-md:sr-only">
        <tr>
          {["Reference", "Status", "Customer", "Order and item", "Reason", "Raised"].map((heading) => (
            <th key={heading} scope="col" className="px-4 py-2 font-semibold">
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-md:block">
        {requests.map((request) => (
          <tr
            key={request.reference}
            className="relative border-t border-line hover:bg-desk/60 max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-3 max-md:gap-y-1 max-md:px-4 max-md:py-3 md:*:px-4 md:*:py-3"
          >
            <td>
              {/* The link's ::after covers the row, so the whole row can be clicked. */}
              <Link
                href={`/requests/${request.reference}`}
                className="label-type text-lg text-courier after:absolute after:inset-0"
              >
                {request.reference}
              </Link>
            </td>
            <td>
              <StatusBadge status={request.status} />
            </td>
            <td className="max-md:col-span-2">
              <div className="font-medium wrap-anywhere">{request.customerName}</div>
              <div className="text-sm wrap-anywhere text-ink-soft">{request.customerEmail}</div>
            </td>
            <td className="max-md:col-span-2">
              <div className="wrap-anywhere">
                {request.quantity} × {request.itemName}
              </div>
              <div className="text-sm wrap-anywhere text-ink-soft">{request.orderNumber}</div>
            </td>
            <td>{REASON_LABELS[request.reason]}</td>
            <td className="whitespace-nowrap text-ink-soft">{formatDate(request.createdAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
