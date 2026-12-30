import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { RESOLUTION_LABELS, type Resolution } from "@/constants/return-request";
import type { Transition } from "./request-actions";

export function ApproveForm({
  isBusy,
  onApprove,
  onCancel,
}: {
  isBusy: boolean;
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
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <fieldset>
        <legend className="mb-1 font-medium">What does the customer get?</legend>
        <div className="flex flex-wrap gap-x-6">
          {(Object.keys(RESOLUTION_LABELS) as Resolution[]).map((option) => (
            <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="resolution"
                className="size-5 accent-courier"
                checked={resolution === option}
                onChange={() => setResolution(option)}
              />
              {RESOLUTION_LABELS[option]}
            </label>
          ))}
        </div>
      </fieldset>
      {resolution === "refund" && (
        <div className="max-w-60">
          <Field label="Refund amount (₹)">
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
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isBusy}>
          Approve request
        </Button>
        <Button variant="secondary" disabled={isBusy} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
