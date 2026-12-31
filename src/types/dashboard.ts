import type { Reason, Resolution } from "@/constants/return-request";
import type { ReturnRequest } from "./return-request";

/** Unfinished requests, grouped by how many days ago they were raised. */
export type WaitingCounts = {
  upTo3Days: number;
  upTo7Days: number;
  upTo14Days: number;
  over14Days: number;
};

export type Dashboard<Timestamp = string> = {
  total: number;
  waiting: WaitingCounts;
  refunds: { toPay: number; paid: number };
  reasons: Record<Reason, number>;
  resolutions: Record<Resolution, number>;
  /** The unfinished requests past the waiting limit that were raised first. */
  longestWaiting: ReturnRequest<Timestamp>[];
};
