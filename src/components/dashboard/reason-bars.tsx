import {
  RiArrowGoBackLine,
  RiFileWarningLine,
  RiRulerLine,
  RiShuffleLine,
  RiHammerLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import Link from "next/link";
import {
  REASON_LABELS,
  REASONS,
  type Reason,
} from "@/constants/return-request";

const ICONS: Record<Reason, RemixiconComponentType> = {
  damaged: RiHammerLine,
  wrong_item: RiShuffleLine,
  size_issue: RiRulerLine,
  not_as_described: RiFileWarningLine,
  changed_mind: RiArrowGoBackLine,
};

/** Each bar is the reason's share of all requests, and leads to those requests in the list. */
export function ReasonBars({
  reasons,
  total,
}: {
  reasons: Record<Reason, number>;
  total: number;
}) {
  return (
    <ul className="mt-3">
      {REASONS.map((reason) => {
        const Icon = ICONS[reason];
        return (
          <li key={reason}>
            <Link
              href={`/?reason=${reason}`}
              className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-1.75 hover:bg-canvas"
            >
              <span className="grid size-10.5 shrink-0 place-items-center rounded-full bg-brand-tint">
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="flex-1">
                <span className="flex justify-between leading-tight">
                  {REASON_LABELS[reason]}
                  <span className="font-semibold tabular-nums">
                    {reasons[reason]}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="mt-1.5 block h-2 overflow-hidden rounded-full bg-line/60"
                >
                  <span
                    className="block h-full rounded-full bg-brand"
                    style={{
                      width: `${(reasons[reason] / Math.max(total, 1)) * 100}%`,
                    }}
                  />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
