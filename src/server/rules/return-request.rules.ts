import { STATUS_LABELS, type Resolution, type Status } from "@/constants/return-request";
import { ApiError } from "@/server/errors";
import type { AllowedActions } from "@/types/return-request";

// Business rules 1, 2, 4 and 5. Rule 3 (one live request per item) has to hold across rows,
// so it is a unique index in the database: see one_live_request_per_item.

const TRANSITIONS: Record<Status, Status[]> = {
  open: ["in_review"],
  in_review: ["approved", "rejected"],
  approved: ["completed"],
  rejected: [],
  completed: [],
};

const EDITABLE: Status[] = ["open", "in_review"];
const REMOVABLE: Status[] = ["open", "rejected"];

/** The interface draws its buttons from this, so it never needs its own copy of the rules. */
export function allowedActions(status: Status): AllowedActions {
  return {
    transitions: TRANSITIONS[status],
    edit: EDITABLE.includes(status),
    remove: REMOVABLE.includes(status),
  };
}

export function assertTransition(from: Status, to: Status) {
  const allowed = TRANSITIONS[from];
  if (allowed.includes(to)) return;

  const next = allowed.length
    ? `From here it can only move to ${allowed.map((status) => STATUS_LABELS[status]).join(" or ")}.`
    : `${STATUS_LABELS[from]} is final.`;
  throw new ApiError(
    409,
    "ILLEGAL_TRANSITION",
    `A request that is ${STATUS_LABELS[from]} cannot move to ${STATUS_LABELS[to]}. ${next}`,
    { from, to, allowed },
  );
}

export function assertResolution(to: Status, resolution: Resolution | null, refundAmount: number | null) {
  if (to !== "approved") {
    if (resolution === null && refundAmount === null) return;
    throw new ApiError(
      422,
      "RESOLUTION_NOT_ALLOWED",
      "A resolution and a refund amount can only be given when approving a request.",
    );
  }
  if (resolution === null) {
    throw new ApiError(
      422,
      "RESOLUTION_REQUIRED",
      "Choose Refund, Replacement or Store Credit to approve this request.",
    );
  }
  if (resolution === "refund" && (refundAmount === null || refundAmount <= 0)) {
    throw new ApiError(422, "REFUND_AMOUNT_REQUIRED", "A refund needs an amount greater than zero.");
  }
  if (resolution !== "refund" && refundAmount !== null) {
    throw new ApiError(
      422,
      "REFUND_AMOUNT_NOT_ALLOWED",
      "A refund amount can only be recorded when the resolution is Refund.",
    );
  }
}

export function assertEditable(status: Status) {
  if (EDITABLE.includes(status)) return;
  throw new ApiError(
    409,
    "REQUEST_LOCKED",
    `This request is ${STATUS_LABELS[status]}, so its customer and item details can no longer be edited.`,
    { status },
  );
}

export function assertRemovable(status: Status) {
  if (REMOVABLE.includes(status)) return;
  throw new ApiError(
    409,
    "REQUEST_NOT_REMOVABLE",
    `This request is ${STATUS_LABELS[status]}. Only Open or Rejected requests can be taken off the desk.`,
    { status },
  );
}
