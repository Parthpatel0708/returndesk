// The vocabulary of the product, shared by the server and the interface.
// The values match the enum types in db/migrations/001_initial.sql.

export const STATUSES = ["open", "in_review", "approved", "rejected", "completed"] as const;
export const REASONS = ["damaged", "wrong_item", "size_issue", "not_as_described", "changed_mind"] as const;
export const RESOLUTIONS = ["refund", "replacement", "store_credit"] as const;

/** An unfinished request that has waited longer than this is marked in the list. */
export const WAITING_LIMIT_DAYS = 7;

export type Status = (typeof STATUSES)[number];
export type Reason = (typeof REASONS)[number];
export type Resolution = (typeof RESOLUTIONS)[number];

export const STATUS_LABELS: Record<Status, string> = {
  open: "Open",
  in_review: "In Review",
  approved: "Approved",
  rejected: "Rejected",
  completed: "Completed",
};

export const REASON_LABELS: Record<Reason, string> = {
  damaged: "Damaged",
  wrong_item: "Wrong Item",
  size_issue: "Size Issue",
  not_as_described: "Not As Described",
  changed_mind: "Changed Mind",
};

export const RESOLUTION_LABELS: Record<Resolution, string> = {
  refund: "Refund",
  replacement: "Replacement",
  store_credit: "Store Credit",
};
