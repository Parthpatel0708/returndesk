"use client";

import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { WAITING_LIMIT_DAYS } from "@/constants/return-request";
import { useApi } from "@/hooks/use-api";
import {
  daysSince,
  formatDays,
  formatMoney,
  formatWholeMoney,
} from "@/lib/format";
import type { Dashboard as DashboardData } from "@/types/dashboard";
import { Card } from "./card";
import { DonutChart } from "./donut-chart";
import { LongestWaiting } from "./longest-waiting";
import { ReasonBars } from "./reason-bars";
import { WaitingChart } from "./waiting-chart";

const OLDEST_FIRST = `/?waitingOverDays=${WAITING_LIMIT_DAYS}&sort=createdAt&order=asc`;

export function Dashboard() {
  const { data, error, isLoading, reload } = useApi<{ data: DashboardData }>(
    "/api/dashboard",
  );
  return (
    <>
      <div className="bg-brand">
        <div className="page flex min-h-18 flex-wrap items-center justify-between gap-x-6 py-2.5">
          <h1 className="text-2xl">Dashboard</h1>
          {data && <p>{data.data.total} requests on the desk</p>}
        </div>
      </div>
      <div className="page py-4">
        {error && !isLoading && (
          <ErrorMessage error={error}>
            <Button variant="secondary" onClick={reload}>
              Try again
            </Button>
          </ErrorMessage>
        )}
        {!data && isLoading && <DashboardSkeleton />}
        {data && <Figures {...data.data} />}
      </div>
    </>
  );
}

function Figures({
  total,
  waiting,
  refunds,
  reasons,
  resolutions,
  longestWaiting,
}: DashboardData) {
  const late = waiting.upTo14Days + waiting.over14Days;
  const unfinished = waiting.upTo3Days + waiting.upTo7Days + late;
  const resolved =
    resolutions.refund + resolutions.replacement + resolutions.store_credit;
  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:*:col-span-4">
      <section className="flex flex-col rounded-2xl bg-ink p-5 text-white sm:p-6 lg:col-span-5!">
        <h2 className="text-lg">Waiting too long</h2>
        <p className="mt-2 mb-4 flex items-end gap-3.5 text-lg leading-snug text-white/85">
          <span className="text-[5.5rem] leading-none font-semibold tracking-tight text-brand tabular-nums">
            {late}
          </span>
          <span className="pb-2">
            of {unfinished} unfinished requests are past {WAITING_LIMIT_DAYS}{" "}
            days
          </span>
        </p>
        <span
          aria-hidden
          className="block h-2.5 overflow-hidden rounded-full bg-white/20"
        >
          <span
            className="block h-full rounded-full bg-brand"
            style={{ width: `${(late / Math.max(unfinished, 1)) * 100}%` }}
          />
        </span>
        {longestWaiting.length > 0 && (
          <>
            <p className="mt-3 mb-5 text-[0.9375rem] text-white/80">
              The oldest has waited{" "}
              {formatDays(daysSince(longestWaiting[0].createdAt))}.
            </p>
            <div className="mt-auto">
              <ButtonLink href={OLDEST_FIRST}>
                Show {late === 1 ? "this request" : `these ${late}`}
              </ButtonLink>
            </div>
          </>
        )}
      </section>
      <div className="grid lg:col-span-7!">
        <Card
          title="How long requests have waited"
          note={`${unfinished} unfinished requests, by age`}
        >
          <WaitingChart waiting={waiting} />
        </Card>
      </div>
      <Card title="Refunds" note="Approved and completed requests">
        <DonutChart
          total={formatWholeMoney(refunds.toPay + refunds.paid)}
          unit="in total"
          slices={[
            {
              label: "To pay",
              value: refunds.toPay,
              text: formatMoney(refunds.toPay),
              stroke: "stroke-open",
              swatch: "bg-open",
            },
            {
              label: "Paid",
              value: refunds.paid,
              text: formatMoney(refunds.paid),
              stroke: "stroke-approved",
              swatch: "bg-approved",
            },
          ]}
        />
      </Card>
      <Card title="What customers got" note="Approved and completed requests">
        <DonutChart
          total={String(resolved)}
          unit="requests"
          slices={[
            {
              label: "Refund",
              value: resolutions.refund,
              text: String(resolutions.refund),
              stroke: "stroke-brand",
              swatch: "bg-brand",
            },
            {
              label: "Replacement",
              value: resolutions.replacement,
              text: String(resolutions.replacement),
              stroke: "stroke-in-review",
              swatch: "bg-in-review",
            },
            {
              label: "Store Credit",
              value: resolutions.store_credit,
              text: String(resolutions.store_credit),
              stroke: "stroke-approved",
              swatch: "bg-approved",
            },
          ]}
        />
      </Card>
      <Card
        title="Why items come back"
        note={`All ${total} requests, by reason`}
      >
        <ReasonBars reasons={reasons} total={total} />
      </Card>
      <div className="lg:col-span-12!">
        <Card
          title="Waiting the longest"
          note={`Unfinished for more than ${WAITING_LIMIT_DAYS} days, oldest first`}
        >
          <LongestWaiting requests={longestWaiting} />
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" className="grid gap-4 lg:grid-cols-2">
      <span className="sr-only">Loading the dashboard</span>
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="space-y-4 rounded-2xl border border-line bg-sheet p-6"
        >
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-56 w-full" />
        </div>
      ))}
    </div>
  );
}
