import { RiCheckLine, RiCloseLine } from "@remixicon/react";
import { STATUS_LABELS, type Status } from "@/constants/return-request";
import { STATUS_STYLES } from "./status-styles";

/** Shows where a request is on its way through the desk. */
export function LifecycleTrack({ status }: { status: Status }) {
  const steps: Status[] =
    status === "rejected"
      ? ["open", "in_review", "rejected"]
      : ["open", "in_review", "approved", "completed"];
  const current = steps.indexOf(status);
  const CurrentIcon = status === "rejected" ? RiCloseLine : status === "completed" ? RiCheckLine : null;

  return (
    <ol className="flex" aria-label="Progress">
      {steps.map((step, index) => (
        <li
          key={step}
          aria-current={index === current ? "step" : undefined}
          className="relative flex-1 last:flex-none"
        >
          {index < steps.length - 1 && (
            <span
              aria-hidden
              className={`absolute top-3.5 left-7 right-0 h-0.5 ${index < current ? "bg-ink" : "bg-line"}`}
            />
          )}
          <span
            aria-hidden
            className={`relative grid size-7 place-items-center rounded-full text-white ${
              index < current
                ? "bg-ink"
                : index === current
                  ? STATUS_STYLES[step].solid
                  : "border-2 border-control bg-sheet"
            }`}
          >
            {index < current && <RiCheckLine className="size-4" />}
            {index === current &&
              (CurrentIcon ? (
                <CurrentIcon className="size-4" />
              ) : (
                <span className="size-2.5 rounded-full bg-white" />
              ))}
          </span>
          <span
            className={`mt-1.5 block text-sm ${index === current ? "font-semibold" : index > current ? "text-ink-soft" : ""}`}
          >
            {STATUS_LABELS[step]}
          </span>
        </li>
      ))}
    </ol>
  );
}
