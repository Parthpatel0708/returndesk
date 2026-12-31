import { DatabaseError } from "pg";
import { getPool, withTransaction } from "@/server/db";
import { ApiError } from "@/server/errors";
import * as repository from "@/server/repositories/return-request.repository";
import type { Database, RequestRow } from "@/server/repositories/return-request.repository";
import {
  allowedActions,
  assertEditable,
  assertRemovable,
  assertResolution,
  assertTransition,
} from "@/server/rules/return-request.rules";
import type {
  CreateRequestInput,
  ListQuery,
  LiveQuery,
  TransitionInput,
  UpdateRequestInput,
} from "@/server/validators/return-request.validator";
import type {
  Note,
  RequestDetails,
  RequestPage,
  RequestWithNotes,
  ReturnRequest,
  StatusCounts,
} from "@/types/return-request";

// What an agent can do. Each function finds the request, has the rules checked, and saves.

export async function listRequests(query: ListQuery): Promise<RequestPage<Date>> {
  const { search, status, reason, waitingOverDays, page, pageSize } = query;
  const [rows, counts] = await Promise.all([
    repository.findRequests(getPool(), query),
    // Counted without the status filter, so each status tab can show what it would hold.
    repository.countRequestsByStatus(getPool(), { search, reason, waitingOverDays }),
  ]);

  const statusCounts: StatusCounts = { open: 0, in_review: 0, approved: 0, rejected: 0, completed: 0 };
  for (const row of counts) statusCounts[row.status] = row.count;
  const total = status
    ? statusCounts[status]
    : Object.values(statusCounts).reduce((sum, count) => sum + count, 0);

  return {
    data: rows.map(withoutId),
    pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    statusCounts,
  };
}

export async function getRequest(reference: string): Promise<RequestWithNotes<Date>> {
  const row = found(await repository.findRequestByReference(getPool(), parseReference(reference)));
  return withNotes(getPool(), row);
}

/** The request that would block a new one for this item, or null when the item is free. */
export async function getLiveRequest({ orderNumber, itemSku }: LiveQuery): Promise<ReturnRequest<Date> | null> {
  const row = await repository.findLiveRequest(getPool(), orderNumber, itemSku);
  return row ? withoutId(row) : null;
}

export async function createRequest(input: CreateRequestInput): Promise<RequestWithNotes<Date>> {
  try {
    return await withNotes(getPool(), await repository.insertRequest(getPool(), input));
  } catch (error) {
    if (isDuplicateLiveRequest(error)) throw await duplicateError(input);
    throw error;
  }
}

export async function updateRequest(
  reference: string,
  changes: UpdateRequestInput,
): Promise<RequestWithNotes<Date>> {
  let details: RequestDetails | undefined;
  try {
    return await withTransaction(async (client) => {
      const current = found(await repository.lockRequestByReference(client, parseReference(reference)));
      assertEditable(current.status);
      details = { ...current, ...changes };
      return withNotes(client, await repository.updateRequestDetails(client, current.id, details));
    });
  } catch (error) {
    // Correcting the order or item can also collide with another live request.
    if (details && isDuplicateLiveRequest(error)) throw await duplicateError(details);
    throw error;
  }
}

export async function transitionRequest(
  reference: string,
  { to, resolution, refundAmount, note }: TransitionInput,
): Promise<RequestWithNotes<Date>> {
  return withTransaction(async (client) => {
    const current = found(await repository.lockRequestByReference(client, parseReference(reference)));
    assertTransition(current.status, to);
    assertResolution(to, resolution, refundAmount);
    const updated = await repository.updateRequestStatus(client, current.id, to, resolution, refundAmount);
    if (note) await repository.insertNote(client, current.id, note);
    return withNotes(client, updated);
  });
}

export async function removeRequest(reference: string): Promise<void> {
  await withTransaction(async (client) => {
    const current = found(await repository.lockRequestByReference(client, parseReference(reference)));
    assertRemovable(current.status);
    await repository.markRequestRemoved(client, current.id);
  });
}

export async function addNote(reference: string, body: string): Promise<Note<Date>> {
  const { id } = found(await repository.findRequestByReference(getPool(), parseReference(reference)));
  return repository.insertNote(getPool(), id, body);
}

/** Refuses anything that cannot be a reference before it reaches the database. */
function parseReference(reference: string): string {
  const wanted = reference.toUpperCase();
  if (!/^RET-\d+$/.test(wanted)) throw notFoundError();
  return wanted;
}

function found(row: RequestRow | undefined): RequestRow {
  if (!row) throw notFoundError();
  return row;
}

function notFoundError() {
  return new ApiError(404, "REQUEST_NOT_FOUND", "There is no request with this reference on the desk.");
}

async function withNotes(db: Database, row: RequestRow): Promise<RequestWithNotes<Date>> {
  const notes = await repository.findNotes(db, row.id);
  return { ...withoutId(row), notes, allowedActions: allowedActions(row.status) };
}

/** The numeric id is for joins only. Callers know a request by its reference. */
function withoutId({ id, ...request }: RequestRow): ReturnRequest<Date> {
  return request;
}

function isDuplicateLiveRequest(error: unknown) {
  return error instanceof DatabaseError && error.constraint === "one_live_request_per_item";
}

async function duplicateError({ orderNumber, itemSku }: RequestDetails) {
  // The other request may have been closed since our write was refused, so it can be missing.
  const existing = await repository.findLiveRequest(getPool(), orderNumber, itemSku);
  return new ApiError(
    409,
    "DUPLICATE_LIVE_REQUEST",
    `${existing?.reference ?? "Another request"} is already live for item ${itemSku} on order ${orderNumber}. Close it out before raising another.`,
    { existingReference: existing?.reference },
  );
}
