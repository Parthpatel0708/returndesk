import { useState, type ReactNode, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Field } from "@/components/ui/field";
import { REASON_LABELS } from "@/constants/return-request";
import type { RequestError } from "@/lib/api-client";
import type { RequestDetails } from "@/types/return-request";

/**
 * Used for raising a request and for correcting one. It does not repeat the server's checks:
 * the server names each field that needs attention, and the message appears beside it.
 */
export function RequestForm({
  initial,
  submitLabel,
  onSubmit,
  cancel,
}: {
  initial?: RequestDetails;
  submitLabel: string;
  /** Resolves once saved. Rejects with a RequestError when the server refuses. */
  onSubmit: (details: Record<string, unknown>) => Promise<void>;
  cancel: ReactNode;
}) {
  const [error, setError] = useState<RequestError | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const errors = error?.details.fields ?? {};

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setIsSaving(true);
    setError(null);
    try {
      await onSubmit({
        ...values,
        customerPhone: values.customerPhone || null,
        quantity: Number(values.quantity),
      });
    } catch (refusal) {
      setError(refusal as RequestError);
      setIsSaving(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-8 rounded-2xl bg-sheet p-5 sm:p-8">
      <fieldset className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <legend className="mb-4 font-display text-xl font-semibold">Customer</legend>
        <Field label="Name" errors={errors.customerName}>
          {(props) => <input {...props} name="customerName" defaultValue={initial?.customerName} />}
        </Field>
        <Field label="Email" errors={errors.customerEmail}>
          {(props) => <input {...props} name="customerEmail" type="email" defaultValue={initial?.customerEmail} />}
        </Field>
        <Field label="Phone (optional)" errors={errors.customerPhone}>
          {(props) => <input {...props} name="customerPhone" type="tel" defaultValue={initial?.customerPhone ?? ""} />}
        </Field>
      </fieldset>
      <fieldset className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <legend className="mb-4 font-display text-xl font-semibold">Order and item</legend>
        <Field label="Order number" hint="For example ORD-20410" errors={errors.orderNumber}>
          {(props) => <input {...props} name="orderNumber" defaultValue={initial?.orderNumber} />}
        </Field>
        <Field label="Item SKU" hint="The product code on the packing slip" errors={errors.itemSku}>
          {(props) => <input {...props} name="itemSku" defaultValue={initial?.itemSku} />}
        </Field>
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
            <select {...props} className={`${props.className} pr-9`} name="reason" defaultValue={initial?.reason ?? ""}>
              <option value="" disabled>
                Choose a reason
              </option>
              {Object.entries(REASON_LABELS).map(([reason, label]) => (
                <option key={reason} value={reason}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </Field>
      </fieldset>
      {error && <ErrorMessage error={error} />}
      <div className="flex flex-wrap gap-2 border-t border-line pt-5">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : submitLabel}
        </Button>
        {cancel}
      </div>
    </form>
  );
}
