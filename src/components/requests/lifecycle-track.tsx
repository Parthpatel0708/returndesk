import { STATUS_LABELS, type Status } from "@/constants/return-request";

/** Shows where a request is on its way through the desk. */
export function LifecycleTrack({ status }: { status: Status }) {
  const steps: Status[] =
    status === "rejected" ? ["open", "in_review", "rejected"] : ["open", "in_review", "approved", "completed"];
  const current = steps.indexOf(status);
  const reached = status === "rejected" ? "border-danger" : "border-courier";

  return (
    <ol className="flex gap-1" aria-label="Progress">
      {steps.map((step, index) => (
        <li
          key={step}
          aria-current={index === current ? "step" : undefined}
          className={`flex-1 border-t-8 pt-1 text-sm ${index <= current ? reached : "border-line text-ink-soft"} ${
            index === current ? "font-bold" : ""
          }`}
        >
          {STATUS_LABELS[step]}
        </li>
      ))}
    </ol>
  );
}
