import { RESOLUTION_LABELS } from "@/constants/return-request";
import { formatMoney } from "@/lib/format";
import type { ReturnRequest } from "@/types/return-request";

/** What is owed to the customer once a request is approved, where it cannot be missed. */
export function NextStep({ request }: { request: ReturnRequest }) {
  if (request.status !== "approved" || !request.resolution) return null;
  const isRefund = request.refundAmount !== null;
  return (
    <section className="rounded-2xl border border-brand bg-brand-tint p-5 sm:p-6">
      <h2 className="font-semibold">
        {isRefund ? "Next step: pay the refund" : `Next step: send the ${RESOLUTION_LABELS[request.resolution].toLowerCase()}`}
      </h2>
      {request.refundAmount !== null && (
        <p className="mt-1 text-3xl font-semibold tabular-nums">{formatMoney(request.refundAmount)}</p>
      )}
      <p className="mt-1 wrap-anywhere">
        To {request.customerName}, for {request.quantity} × {request.itemName}. Mark the request as completed once
        it is {isRefund ? "paid" : "sent"}.
      </p>
    </section>
  );
}
