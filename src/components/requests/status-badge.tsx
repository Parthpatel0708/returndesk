import { STATUS_LABELS, type Status } from "@/constants/return-request";
import { STATUS_STYLES } from "./status-styles";

export function StatusBadge({ status }: { status: Status }) {
  const { badge, solid } = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full py-1 pr-3 pl-2.5 text-sm font-semibold whitespace-nowrap ${badge}`}
    >
      <span aria-hidden className={`size-2 rounded-full ${solid}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}
