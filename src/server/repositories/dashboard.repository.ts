import type { Database } from "@/server/repositories/return-request.repository";
import type { Reason, Resolution } from "@/constants/return-request";
import type { WaitingCounts } from "@/types/dashboard";

export type Totals = WaitingCounts & { total: number; toPay: number; paid: number };

/** One pass over the requests on the desk. FILTER makes each figure count only its own rows. */
export async function findTotals(db: Database): Promise<Totals> {
  const { rows } = await db.query<Totals>(
    `SELECT
       count(*)::int AS total,
       count(*) FILTER (WHERE is_unfinished AND age <= interval '3 days')::int AS "upTo3Days",
       count(*) FILTER (WHERE is_unfinished AND age > interval '3 days' AND age <= interval '7 days')::int AS "upTo7Days",
       count(*) FILTER (WHERE is_unfinished AND age > interval '7 days' AND age <= interval '14 days')::int AS "upTo14Days",
       count(*) FILTER (WHERE is_unfinished AND age > interval '14 days')::int AS "over14Days",
       coalesce(sum(refund_amount) FILTER (WHERE status = 'approved'), 0)::float8 AS "toPay",
       coalesce(sum(refund_amount) FILTER (WHERE status = 'completed'), 0)::float8 AS paid
     FROM (
       SELECT status, refund_amount, now() - created_at AS age, status NOT IN ('rejected', 'completed') AS is_unfinished
       FROM return_requests
       WHERE removed_at IS NULL
     ) AS on_desk`,
  );
  return rows[0];
}

export async function countByReason(db: Database): Promise<{ reason: Reason; count: number }[]> {
  const { rows } = await db.query<{ reason: Reason; count: number }>(
    "SELECT reason, count(*)::int AS count FROM return_requests WHERE removed_at IS NULL GROUP BY reason",
  );
  return rows;
}

export async function countByResolution(db: Database): Promise<{ resolution: Resolution; count: number }[]> {
  const { rows } = await db.query<{ resolution: Resolution; count: number }>(
    `SELECT resolution, count(*)::int AS count
     FROM return_requests
     WHERE removed_at IS NULL AND resolution IS NOT NULL
     GROUP BY resolution`,
  );
  return rows;
}
