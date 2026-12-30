import type { Status } from "@/constants/return-request";

// Tailwind only finds class names that are written out in full, so each one is spelled here.
export const STATUS_STYLES: Record<Status, { badge: string; solid: string }> = {
  open: { badge: "bg-open-tint text-open-ink", solid: "bg-open" },
  in_review: { badge: "bg-in-review-tint text-in-review-ink", solid: "bg-in-review" },
  approved: { badge: "bg-approved-tint text-approved-ink", solid: "bg-approved" },
  rejected: { badge: "bg-rejected-tint text-rejected-ink", solid: "bg-rejected" },
  completed: { badge: "bg-completed-tint text-completed-ink", solid: "bg-completed" },
};
