import { WAITING_LIMIT_DAYS } from "@/constants/return-request";
import { getPool } from "@/server/db";
import * as repository from "@/server/repositories/dashboard.repository";
import { listRequests } from "@/server/services/return-request.service";
import type { Dashboard } from "@/types/dashboard";

export async function getDashboard(): Promise<Dashboard<Date>> {
  const [totals, reasonRows, resolutionRows, longestWaiting] = await Promise.all([
    repository.findTotals(getPool()),
    repository.countByReason(getPool()),
    repository.countByResolution(getPool()),
    listRequests({
      search: "",
      waitingOverDays: WAITING_LIMIT_DAYS,
      sort: "createdAt",
      order: "asc",
      page: 1,
      pageSize: 4,
    }),
  ]);
  const { total, toPay, paid, ...waiting } = totals;

  // GROUP BY leaves out anything with no requests, so every count starts from zero.
  const reasons: Dashboard["reasons"] = {
    damaged: 0,
    wrong_item: 0,
    size_issue: 0,
    not_as_described: 0,
    changed_mind: 0,
  };
  for (const row of reasonRows) reasons[row.reason] = row.count;
  const resolutions: Dashboard["resolutions"] = { refund: 0, replacement: 0, store_credit: 0 };
  for (const row of resolutionRows) resolutions[row.resolution] = row.count;

  return { total, waiting, refunds: { toPay, paid }, reasons, resolutions, longestWaiting: longestWaiting.data };
}
