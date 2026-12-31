import { RiArchiveLine, RiCheckLine, RiCloseLine, RiPencilLine } from "@remixicon/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ErrorMessage } from "@/components/ui/error-message";
import { RESOLUTION_LABELS, type Status } from "@/constants/return-request";
import type { RequestError } from "@/lib/api-client";
import { formatMoney } from "@/lib/format";
import type { RequestWithNotes, ReturnRequest } from "@/types/return-request";
import { ApproveForm } from "./approve-form";
import { Confirm } from "./confirm";
import { RejectForm } from "./reject-form";

export type Transition = { to: Status; resolution?: string; refundAmount?: number; note?: string };
type DialogName = "approve" | "reject" | "complete" | "remove";

/** Offers only what the server listed in `allowedActions`. */
export function RequestActions({
  request,
  isBusy,
  error,
  onClearError,
  onTransition,
  onEdit,
  onRemove,
}: {
  request: RequestWithNotes;
  isBusy: boolean;
  error: RequestError | null;
  onClearError: () => void;
  onTransition: (transition: Transition) => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const [dialog, setDialog] = useState<DialogName | null>(null);
  const { transitions, edit, remove } = request.allowedActions;

  function open(next: DialogName) {
    onClearError();
    setDialog(next);
  }
  function close() {
    onClearError();
    setDialog(null);
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {transitions.includes("in_review") && (
          <Button disabled={isBusy} onClick={() => onTransition({ to: "in_review" })}>
            Start review
          </Button>
        )}
        {transitions.includes("approved") && (
          <Button disabled={isBusy} onClick={() => open("approve")}>
            <RiCheckLine aria-hidden className="size-4.5" />
            Approve
          </Button>
        )}
        {transitions.includes("rejected") && (
          <Button variant="dangerQuiet" disabled={isBusy} onClick={() => open("reject")}>
            <RiCloseLine aria-hidden className="size-4.5" />
            Reject
          </Button>
        )}
        {transitions.includes("completed") && (
          <Button disabled={isBusy} onClick={() => open("complete")}>
            <RiCheckLine aria-hidden className="size-4.5" />
            Mark as completed
          </Button>
        )}
        {edit && (
          <Button variant="secondary" disabled={isBusy} onClick={onEdit}>
            <RiPencilLine aria-hidden className="size-4" />
            Edit details
          </Button>
        )}
        {remove && (
          <Button variant="dangerQuiet" disabled={isBusy} onClick={() => open("remove")}>
            <RiArchiveLine aria-hidden className="size-4" />
            Take off the desk
          </Button>
        )}
      </div>
      {/* An open dialog shows the refusal itself. */}
      {error && !dialog && (
        <div className="basis-full">
          <ErrorMessage error={error} />
        </div>
      )}

      {dialog === "approve" && (
        <Dialog title="Approve this request" description="Choose what the customer gets." onClose={close}>
          <ApproveForm isBusy={isBusy} error={error} onApprove={onTransition} onCancel={close} />
        </Dialog>
      )}
      {dialog === "reject" && (
        <Dialog
          title="Reject this request?"
          description="This is final. Its details can no longer be edited, but you can still add notes."
          onClose={close}
        >
          <RejectForm isBusy={isBusy} error={error} onReject={onTransition} onCancel={close} />
        </Dialog>
      )}
      {dialog === "complete" && (
        <Dialog title="Mark this request as completed?" description={describeCompletion(request)} onClose={close}>
          <Confirm
            label="Yes, mark as completed"
            cancelLabel="Not yet"
            variant="primary"
            isBusy={isBusy}
            error={error}
            onConfirm={() => onTransition({ to: "completed" })}
            onCancel={close}
          />
        </Dialog>
      )}
      {dialog === "remove" && (
        <Dialog
          title="Take this request off the desk?"
          description="It leaves the list and can no longer be opened. The record itself is kept."
          onClose={close}
        >
          <Confirm
            label="Take off the desk"
            isBusy={isBusy}
            error={error}
            onConfirm={onRemove}
            onCancel={close}
          />
        </Dialog>
      )}
    </>
  );
}

function describeCompletion({ customerName, resolution, refundAmount }: ReturnRequest) {
  const owed =
    refundAmount !== null
      ? `the refund of ${formatMoney(refundAmount)} has been paid`
      : `the ${resolution ? RESOLUTION_LABELS[resolution].toLowerCase() : "resolution"} has been sent`;
  return `Check that ${owed} to ${customerName}. This is final.`;
}
