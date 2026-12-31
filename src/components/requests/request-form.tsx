import { RiAlertLine } from "@remixicon/react";
import Link from "next/link";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ErrorMessage } from "@/components/ui/error-message";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { REASON_LABELS, STATUS_LABELS } from "@/constants/return-request";
import { apiFetch, type RequestError } from "@/lib/api-client";
import type { ReturnRequest } from "@/types/return-request";
import { Confirm } from "./confirm";

/**
 * Used for raising a request and for correcting one. It does not repeat the server's checks:
 * the server names each field that needs attention, and the message appears beside it.
 */
export function RequestForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: ReturnRequest;
  submitLabel: string;
  /** Resolves once saved. Rejects with a RequestError when the server refuses. */
  onSubmit: (details: Record<string, unknown>) => Promise<void>;
  onCancel: () => void;
}) {
  const [error, setError] = useState<RequestError | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [liveRequest, setLiveRequest] = useState<ReturnRequest | null>(null);
  const [reason, setReason] = useState<string>(initial?.reason ?? "");
  const [isDiscarding, setIsDiscarding] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const untouched = useRef("");
  const errors = error?.details.fields ?? {};

  useEffect(() => {
    untouched.current = readForm(form.current!);
  }, []);

  function cancel() {
    if (readForm(form.current!) === untouched.current) onCancel();
    else setIsDiscarding(true);
  }

  /** Warns as soon as the order and item are known. The server still decides on saving. */
  async function checkForLiveRequest() {
    const values = new FormData(form.current!);
    const orderNumber = String(values.get("orderNumber")).trim();
    const itemSku = String(values.get("itemSku")).trim();
    if (!orderNumber || !itemSku) return setLiveRequest(null);
    try {
      const { data } = await apiFetch<{ data: ReturnRequest | null }>(
        `/api/requests/live?${new URLSearchParams({ orderNumber, itemSku })}`,
      );
      // When correcting a request, the one found is usually the request itself.
      setLiveRequest(data?.reference === initial?.reference ? null : data);
    } catch {
      // Only an early warning is lost. Saving makes the same check and reports any problem.
      setLiveRequest(null);
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setIsSaving(true);
    setError(null);
    try {
      await onSubmit({
        ...values,
        quantity: Number(values.quantity),
      });
    } catch (refusal) {
      setError(refusal as RequestError);
      setIsSaving(false);
    }
  }

  return (
    <form ref={form} noValidate onSubmit={handleSubmit} className="space-y-8 rounded-2xl border border-line bg-sheet p-5 sm:p-8">
      <fieldset className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <legend className="mb-4 text-xl font-semibold">Order and item</legend>
        <Field label="Order number" hint="For example ORD-20410" errors={errors.orderNumber}>
          {(props) => <input {...props} name="orderNumber" defaultValue={initial?.orderNumber} onBlur={checkForLiveRequest} />}
        </Field>
        <Field label="Item SKU" hint="The product code on the packing slip" errors={errors.itemSku}>
          {(props) => <input {...props} name="itemSku" defaultValue={initial?.itemSku} onBlur={checkForLiveRequest} />}
        </Field>
        {/* The status region is always here, so screen readers announce the warning when it appears. */}
        <div role="status" className="empty:hidden sm:col-span-2">
          {liveRequest && !error && <LiveRequestWarning request={liveRequest} />}
        </div>
        <Field label="Item name" errors={errors.itemName}>
          {(props) => <input {...props} name="itemName" defaultValue={initial?.itemName} />}
        </Field>
        <Field label="Quantity" errors={errors.quantity}>
          {(props) => (
            <input {...props} name="quantity" type="number" min={1} step={1} defaultValue={initial?.quantity ?? 1} />
          )}
        </Field>
        <Field label="Reason for return" errors={errors.reason}>
          {(props) => (
            <>
              <Select
                {...props}
                value={reason}
                options={REASON_LABELS}
                placeholder="Choose a reason"
                onChange={setReason}
              />
              {/* Puts the choice in the form's data with the other fields. */}
              <input type="hidden" name="reason" value={reason} />
            </>
          )}
        </Field>
      </fieldset>
      <fieldset className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <legend className="mb-4 text-xl font-semibold">Customer</legend>
        <Field label="Name" errors={errors.customerName}>
          {(props) => <input {...props} name="customerName" defaultValue={initial?.customerName} />}
        </Field>
        <Field label="Email" errors={errors.customerEmail}>
          {(props) => <input {...props} name="customerEmail" type="email" defaultValue={initial?.customerEmail} />}
        </Field>
        <Field label="Phone" errors={errors.customerPhone}>
          {(props) => <input {...props} name="customerPhone" type="tel" defaultValue={initial?.customerPhone ?? ""} />}
        </Field>
      </fieldset>
      {error && <ErrorMessage error={error} />}
      <div className="flex flex-wrap gap-2 border-t border-line pt-5">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : submitLabel}
        </Button>
        <Button variant="secondary" disabled={isSaving} onClick={cancel}>
          Cancel
        </Button>
      </div>
      {isDiscarding && (
        <Dialog
          title="Discard your changes?"
          description="What you typed has not been saved."
          onClose={() => setIsDiscarding(false)}
        >
          <Confirm
            label="Discard changes"
            cancelLabel="Keep editing"
            onConfirm={onCancel}
            onCancel={() => setIsDiscarding(false)}
          />
        </Dialog>
      )}
    </form>
  );
}

/** Everything in the form as one string, to tell whether anything has changed. */
function readForm(form: HTMLFormElement) {
  return JSON.stringify([...new FormData(form)]);
}

function LiveRequestWarning({ request }: { request: ReturnRequest }) {
  return (
    <div className="flex gap-3 rounded-xl border border-brand bg-brand-tint px-4 py-3">
      <RiAlertLine aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="font-medium wrap-anywhere">
          {request.reference} is already live for this item. It is {STATUS_LABELS[request.status]}, for{" "}
          {request.customerName}. Close it out before raising another.
        </p>
        <Link href={`/requests/${request.reference}`} className="mt-1 inline-block font-semibold underline">
          Open {request.reference}
        </Link>
      </div>
    </div>
  );
}
