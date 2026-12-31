import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Field } from "@/components/ui/field";
import type { RequestError } from "@/lib/api-client";
import type { Transition } from "./request-actions";

export function RejectForm({
  isBusy,
  error,
  onReject,
  onCancel,
}: {
  isBusy: boolean;
  error: RequestError | null;
  onReject: (transition: Transition) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onReject({ to: "rejected", note: `Rejected: ${reason.trim()}` });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Field label="Reason for rejecting" hint="Saved as a note on the request.">
        {(props) => (
          <textarea
            {...props}
            rows={3}
            maxLength={1900}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        )}
      </Field>
      {error && <ErrorMessage error={error} />}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" disabled={isBusy} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" disabled={isBusy || !reason.trim()}>
          Reject request
        </Button>
      </div>
    </form>
  );
}
