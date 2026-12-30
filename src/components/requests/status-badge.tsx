import { STATUS_LABELS, type Status } from "@/constants/return-request";

// Waiting work is bright, finished work is quiet.
const STYLES: Record<Status, string> = {
  open: "bg-tape text-ink",
  in_review: "bg-[#cfddff] text-[#17338f]",
  approved: "bg-[#c4ecd3] text-[#0c4a2c]",
  rejected: "bg-[#f8d0cd] text-[#7d1612]",
  completed: "bg-ink text-white",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded-sm px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
