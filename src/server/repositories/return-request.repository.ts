import type { Pool, PoolClient } from "pg";
import type { Resolution, Status } from "@/constants/return-request";
import type { ListQuery } from "@/server/validators/return-request.validator";
import type { Note, RequestDetails, ReturnRequest } from "@/types/return-request";

// Every SQL statement in the app. Each function runs on the connection it is given, so the
// service layer decides what happens inside one transaction.

export type Database = Pool | PoolClient;
export type RequestRow = ReturnRequest<Date> & { id: number };

// pg returns numeric as a string to protect very large values. A numeric(10, 2) fits a
// float8 without losing a cent, so it is cast and the API can send a JSON number.
const REQUEST_COLUMNS = `
  id,
  reference,
  customer_name         AS "customerName",
  customer_email        AS "customerEmail",
  customer_phone        AS "customerPhone",
  order_number          AS "orderNumber",
  item_sku              AS "itemSku",
  item_name             AS "itemName",
  quantity,
  reason,
  status,
  resolution,
  refund_amount::float8 AS "refundAmount",
  created_at            AS "createdAt",
  updated_at            AS "updatedAt"`;

const NOTE_COLUMNS = `id, body, created_at AS "createdAt"`;

// Column names cannot be query parameters, so the caller's choice is looked up here and
// never placed in the SQL itself.
const SORT_COLUMNS: Record<ListQuery["sort"], string> = {
  createdAt: "created_at",
  updatedAt: "updated_at",
  customerName: "lower(customer_name)",
  itemName: "lower(item_name)",
  orderNumber: "order_number",
  status: "status",
};

type ListFilters = Pick<ListQuery, "search" | "status" | "reason" | "waitingOverDays">;

export async function findRequests(db: Database, query: ListQuery): Promise<RequestRow[]> {
  const { where, values } = buildWhere(query);
  const direction = query.order === "asc" ? "ASC" : "DESC";

  // The id breaks ties, so a row cannot show up on two pages.
  const { rows } = await db.query<RequestRow>(
    `SELECT ${REQUEST_COLUMNS}
     FROM return_requests
     WHERE ${where}
     ORDER BY ${SORT_COLUMNS[query.sort]} ${direction}, id ${direction}
     LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, query.pageSize, (query.page - 1) * query.pageSize],
  );
  return rows;
}

/** How many requests match in each status. Statuses with none are left out. */
export async function countRequestsByStatus(
  db: Database,
  filters: Omit<ListFilters, "status">,
): Promise<{ status: Status; count: number }[]> {
  const { where, values } = buildWhere(filters);
  const { rows } = await db.query<{ status: Status; count: number }>(
    `SELECT status, count(*)::int AS count FROM return_requests WHERE ${where} GROUP BY status`,
    values,
  );
  return rows;
}

export async function findRequestByReference(
  db: Database,
  reference: string,
): Promise<RequestRow | undefined> {
  const { rows } = await db.query<RequestRow>(
    `SELECT ${REQUEST_COLUMNS} FROM return_requests WHERE reference = $1 AND removed_at IS NULL`,
    [reference],
  );
  return rows[0];
}

/**
 * Reads a request and holds its row until the transaction ends. A second agent acting on the
 * same request waits here, then has the rules checked against the state the first one left.
 */
export async function lockRequestByReference(
  client: PoolClient,
  reference: string,
): Promise<RequestRow | undefined> {
  const { rows } = await client.query<RequestRow>(
    `SELECT ${REQUEST_COLUMNS} FROM return_requests WHERE reference = $1 AND removed_at IS NULL FOR UPDATE`,
    [reference],
  );
  return rows[0];
}

export async function findLiveRequest(
  db: Database,
  orderNumber: string,
  itemSku: string,
): Promise<RequestRow | undefined> {
  const { rows } = await db.query<RequestRow>(
    `SELECT ${REQUEST_COLUMNS} FROM return_requests
     WHERE order_number = $1 AND item_sku = $2
       AND status NOT IN ('rejected', 'completed') AND removed_at IS NULL`,
    [orderNumber, itemSku],
  );
  return rows[0];
}

export async function insertRequest(db: Database, details: RequestDetails): Promise<RequestRow> {
  const { rows } = await db.query<RequestRow>(
    `INSERT INTO return_requests
       (customer_name, customer_email, customer_phone, order_number, item_sku, item_name, quantity, reason)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING ${REQUEST_COLUMNS}`,
    detailValues(details),
  );
  return rows[0];
}

export async function updateRequestDetails(
  db: Database,
  id: number,
  details: RequestDetails,
): Promise<RequestRow> {
  const { rows } = await db.query<RequestRow>(
    `UPDATE return_requests
     SET customer_name = $1, customer_email = $2, customer_phone = $3, order_number = $4,
         item_sku = $5, item_name = $6, quantity = $7, reason = $8, updated_at = now()
     WHERE id = $9
     RETURNING ${REQUEST_COLUMNS}`,
    [...detailValues(details), id],
  );
  return rows[0];
}

export async function updateRequestStatus(
  db: Database,
  id: number,
  status: Status,
  resolution: Resolution | null,
  refundAmount: number | null,
): Promise<RequestRow> {
  // COALESCE keeps the resolution recorded at approval when the request is completed.
  const { rows } = await db.query<RequestRow>(
    `UPDATE return_requests
     SET status = $1,
         resolution = COALESCE($2, resolution),
         refund_amount = COALESCE($3, refund_amount),
         updated_at = now()
     WHERE id = $4
     RETURNING ${REQUEST_COLUMNS}`,
    [status, resolution, refundAmount, id],
  );
  return rows[0];
}

export async function markRequestRemoved(db: Database, id: number): Promise<void> {
  await db.query("UPDATE return_requests SET removed_at = now(), updated_at = now() WHERE id = $1", [id]);
}

export async function findNotes(db: Database, requestId: number): Promise<Note<Date>[]> {
  const { rows } = await db.query<Note<Date>>(
    `SELECT ${NOTE_COLUMNS} FROM request_notes WHERE request_id = $1 ORDER BY id`,
    [requestId],
  );
  return rows;
}

export async function insertNote(db: Database, requestId: number, body: string): Promise<Note<Date>> {
  const { rows } = await db.query<Note<Date>>(
    `INSERT INTO request_notes (request_id, body) VALUES ($1, $2) RETURNING ${NOTE_COLUMNS}`,
    [requestId, body],
  );
  return rows[0];
}

/** Builds the condition shared by the page of rows and the counts, so the two always agree. */
function buildWhere({ search, status, reason, waitingOverDays }: ListFilters) {
  const conditions = ["removed_at IS NULL"];
  const values: unknown[] = [];

  if (search) {
    values.push(`%${escapeLike(search)}%`);
    const term = `$${values.length}`;
    const matches = ["reference", "order_number", "customer_name", "customer_email", "item_name"].map(
      (column) => `${column} ILIKE ${term}`,
    );
    // Only something typed like a phone number is compared with the digits of one.
    if (/^\+?[\d\s()-]+$/.test(search) && /\d/.test(search)) {
      values.push(`%${search.replace(/\D/g, "")}%`);
      matches.push(`regexp_replace(customer_phone, '\\D', '', 'g') LIKE $${values.length}`);
    }
    conditions.push(`(${matches.join(" OR ")})`);
  }
  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }
  if (reason) {
    values.push(reason);
    conditions.push(`reason = $${values.length}`);
  }
  if (waitingOverDays !== undefined) {
    values.push(waitingOverDays);
    conditions.push(
      `status NOT IN ('rejected', 'completed') AND created_at < now() - make_interval(days => $${values.length})`,
    );
  }
  return { where: conditions.join(" AND "), values };
}

/** Makes % and _ in a search match themselves instead of acting as wildcards. */
function escapeLike(term: string) {
  return term.replace(/[\\%_]/g, "\\$&");
}

function detailValues(details: RequestDetails) {
  return [
    details.customerName,
    details.customerEmail,
    details.customerPhone,
    details.orderNumber,
    details.itemSku,
    details.itemName,
    details.quantity,
    details.reason,
  ];
}
