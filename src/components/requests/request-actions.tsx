import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Status } from "@/constants/return-request";
import type { AllowedActions } from "@/types/return-request";
import { ApproveForm } from "./approve-form";

const TRANSITION_LABELS: Record<Status, string> = {
  open: "Reopen",
  in_review: "Start review",
  approved: "Approve",
  rejected: "Reject",
  completed: "Mark as completed",
};

export type Transition = { to: Status; resolution?: string; refundAmount?: number };

/** Offers only what the server listed in `allowed`. */
export function RequestActions({
  allowed,
  isBusy,
  onTransition,
  onEdit,
  onRemove,
}: {
  allowed: AllowedActions;
  isBusy: boolean;
  onTransition: (transition: Transition) => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const [step, setStep] = useState<"choose" | "approve" | "reject" | "remove">("choose");
  const back = () => setStep("choose");

  if (step === "approve") {
    return <ApproveForm isBusy={isBusy} onApprove={onTransition} onCancel={back} />;
  }
  if (step === "reject") {
    return (
      <Confirm
        question="Reject this request? This is final, and its details can no longer be edited."
        confirmLabel="Reject request"
        isBusy={isBusy}
        onConfirm={() => onTransition({ to: "rejected" })}
        onCancel={back}
      />
    );
  }
  if (step === "remove") {
    return (
      <Confirm
        question="Take this request off the desk? It leaves the list and can no longer be opened. The record is kept."
        confirmLabel="Take off the desk"
        isBusy={isBusy}
        onConfirm={onRemove}
        onCancel={back}
      />
    );
  }

  const { transitions, edit, remove } = allowed;
  if (!transitions.length && !edit && !remove) {
    return <p className="text-ink-soft">This request is closed. You can still add notes.</p>;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {transitions.map((to) => (
        <Button
          key={to}
          variant={to === "rejected" ? "danger" : "primary"}
          disabled={isBusy}
          onClick={() => {
            if (to === "approved") setStep("approve");
            else if (to === "rejected") setStep("reject");
            else onTransition({ to });
          }}
        >
          {TRANSITION_LABELS[to]}
        </Button>
      ))}
      {edit && (
        <Button variant="secondary" disabled={isBusy} onClick={onEdit}>
          Edit details
        </Button>
      )}
      {remove && (
        <Button variant="danger" disabled={isBusy} onClick={() => setStep("remove")}>
          Take off the desk
        </Button>
      )}
    </div>
  );
}

function Confirm({
  question,
  confirmLabel,
  isBusy,
  onConfirm,
  onCancel,
}: {
  question: string;
  confirmLabel: string;
  isBusy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div>
      <p className="mb-3 font-medium">{question}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="danger" disabled={isBusy} onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button variant="secondary" disabled={isBusy} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
