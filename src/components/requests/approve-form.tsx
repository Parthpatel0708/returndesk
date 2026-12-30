import { Banknote, Gift, RefreshCw, type LucideIcon } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Field } from "@/components/ui/field";
import { RESOLUTION_LABELS, RESOLUTIONS, type Resolution } from "@/constants/return-request";
import type { RequestError } from "@/lib/api-client";
import type { Transition } from "./request-actions";

const ICONS: Record<Resolution, LucideIcon> = { refund: Banknote, replacement: RefreshCw, store_credit: Gift };

export function ApproveForm({
  isBusy,
  error,
  onApprove,
  onCancel,
}: {
  isBusy: boolean;
  error: RequestError | null;
  onApprove: (transition: Transition) => void;
  onCancel: () => void;
}) {
  const [resolution, setResolution] = useState<Resolution>("refund");
  const [amount, setAmount] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onApprove({
      to: "approved",
      resolution,
      // An empty amount is left out, so the server explains that a refund needs one.
      refundAmount: resolution === "refund" && amount !== "" ? Number(amount) : undefined,
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <fieldset className="grid grid-cols-3 gap-2">
        <legend className="sr-only">Resolution</legend>
        {RESOLUTIONS.map((option) => {
          const Icon = ICONS[option];
          return (
            <label
              key={option}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-line px-1 py-4 text-center text-sm font-semibold hover:border-ink-soft has-checked:border-brand has-checked:bg-brand-tint/60 has-checked:text-brand-dark has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand/60"
            >
              <input
                type="radio"
                name="resolution"
                className="sr-only"
                checked={resolution === option}
                onChange={() => setResolution(option)}
              />
              <Icon aria-hidden className="size-6" />
              {RESOLUTION_LABELS[option]}
            </label>
          );
        })}
      </fieldset>
      {resolution === "refund" && (
        <Field label="Refund amount (₹)" errors={error?.details.fields?.refundAmount}>
          {(props) => (
            <input
              {...props}
              type="number"
              min={0.01}
              step={0.01}
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          )}
        </Field>
      )}
      {error && <ErrorMessage error={error} />}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" disabled={isBusy} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isBusy}>
          Approve request
        </Button>
      </div>
    </form>
  );
}
