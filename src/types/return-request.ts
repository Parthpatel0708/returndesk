import type { Reason, Resolution, Status } from "@/constants/return-request";

export type RequestDetails = {
  customerName: string;
  customerEmail: string;
  /** Null only on requests raised before a phone number was required. */
  customerPhone: string | null;
  orderNumber: string;
  itemSku: string;
  itemName: string;
  quantity: number;
  reason: Reason;
};

/** `Timestamp` is a Date when read from Postgres and a string once it has been sent as JSON. */
export type ReturnRequest<Timestamp = string> = RequestDetails & {
  reference: string;
  status: Status;
  resolution: Resolution | null;
  refundAmount: number | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Note<Timestamp = string> = {
  id: number;
  body: string;
  createdAt: Timestamp;
};

export type AllowedActions = {
  transitions: Status[];
  edit: boolean;
  remove: boolean;
};

/** Everything the page for a single request shows. */
export type RequestWithNotes<Timestamp = string> = ReturnRequest<Timestamp> & {
  notes: Note<Timestamp>[];
  allowedActions: AllowedActions;
};

export type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type StatusCounts = Record<Status, number>;

export type RequestPage<Timestamp = string> = {
  data: ReturnRequest<Timestamp>[];
  pagination: Pagination;
  /** Matches for the current search, reason and waiting time in every status, whichever status is chosen. */
  statusCounts: StatusCounts;
};
