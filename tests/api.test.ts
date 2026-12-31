import { afterAll, beforeEach, describe, expect, it } from "vitest";
import * as unknownRoute from "@/app/api/[[...path]]/route";
import * as dashboardRoute from "@/app/api/dashboard/route";
import * as notesRoute from "@/app/api/requests/[reference]/notes/route";
import * as requestRoute from "@/app/api/requests/[reference]/route";
import * as transitionsRoute from "@/app/api/requests/[reference]/transitions/route";
import * as liveRoute from "@/app/api/requests/live/route";
import * as listRoute from "@/app/api/requests/route";
import { getPool } from "@/server/db";

// These call the real route handlers against a real Postgres, because several rules are
// enforced by the database itself.

const valid = {
  customerName: "Asha Rao",
  customerEmail: "asha@example.com",
  customerPhone: "+91 98765 43210",
  orderNumber: "ORD-1",
  itemSku: "SHOE-7",
  itemName: "Running shoe",
  quantity: 1,
  reason: "size_issue",
};

function send(method: string, body?: unknown, path = "/api/requests") {
  return new Request(`http://test${path}`, {
    method,
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
}
const at = (reference: string) => ({ params: Promise.resolve({ reference }) });

const create = (changes = {}) => listRoute.POST(send("POST", { ...valid, ...changes }), undefined);
const list = (query = "") => listRoute.GET(send("GET", undefined, `/api/requests${query}`), undefined);
const findLive = (query: string) =>
  liveRoute.GET(send("GET", undefined, `/api/requests/live?${query}`), undefined);
const get = (reference: string) => requestRoute.GET(send("GET"), at(reference));
const edit = (reference: string, body: unknown) => requestRoute.PATCH(send("PATCH", body), at(reference));
const remove = (reference: string) => requestRoute.DELETE(send("DELETE"), at(reference));
const move = (reference: string, body: unknown) => transitionsRoute.POST(send("POST", body), at(reference));
const note = (reference: string, body: unknown) => notesRoute.POST(send("POST", body), at(reference));

async function createIn(status: string, changes = {}): Promise<string> {
  const { reference } = (await (await create(changes)).json()).data;
  const path: Record<string, object[]> = {
    open: [],
    in_review: [{ to: "in_review" }],
    approved: [{ to: "in_review" }, { to: "approved", resolution: "refund", refundAmount: 499.5 }],
    rejected: [{ to: "in_review" }, { to: "rejected" }],
    completed: [
      { to: "in_review" },
      { to: "approved", resolution: "refund", refundAmount: 499.5 },
      { to: "completed" },
    ],
  };
  for (const step of path[status]) expect((await move(reference, step)).status).toBe(200);
  return reference;
}

async function expectError(response: Response, status: number, code: string) {
  const body = await response.json();
  expect({ status: response.status, code: body.error?.code }).toEqual({ status, code });
  expect(body.error.message).toEqual(expect.any(String));
  return body.error;
}

beforeEach(async () => {
  await getPool().query("TRUNCATE return_requests, request_notes");
});
afterAll(() => getPool().end());

describe("raising a request", () => {
  it("creates an open request with a generated reference", async () => {
    const response = await create({ orderNumber: " ord-1 ", customerEmail: "Asha@Example.com" });
    const { data } = await response.json();

    expect(response.status).toBe(201);
    expect(data.reference).toMatch(/^RET-\d+$/);
    expect(response.headers.get("Location")).toBe(`/api/requests/${data.reference}`);
    expect(data).toMatchObject({ status: "open", orderNumber: "ORD-1", customerEmail: "asha@example.com" });
    expect(data).not.toHaveProperty("id");
  });

  it("names every field that needs attention", async () => {
    const error = await expectError(
      await create({ quantity: 0, reason: "bored", customerEmail: "nope", itemName: "  " }),
      422,
      "VALIDATION_FAILED",
    );
    expect(Object.keys(error.details.fields).sort()).toEqual(["customerEmail", "itemName", "quantity", "reason"]);
  });

  it.each([undefined, null, "", "12ab"])("refuses a request with the phone number %j", async (customerPhone) => {
    const { details } = await expectError(await create({ customerPhone }), 422, "VALIDATION_FAILED");
    expect(Object.keys(details.fields)).toEqual(["customerPhone"]);
  });

  it("refuses a reference typed in by the caller", async () => {
    await expectError(await create({ reference: "RET-1" }), 422, "VALIDATION_FAILED");
  });

  it.each(["{not json", ""])("answers 400 to a body that is not JSON: %j", async (body) => {
    await expectError(await listRoute.POST(send("POST", body), undefined), 400, "INVALID_JSON");
  });

  it.each([null, [], "text", 7])("answers 422 to JSON that is not an object: %j", async (body) => {
    await expectError(
      await listRoute.POST(send("POST", JSON.stringify(body)), undefined),
      422,
      "VALIDATION_FAILED",
    );
  });

  it("refuses a character Postgres cannot store instead of failing", async () => {
    await expectError(await create({ customerName: "a\0b" }), 422, "VALIDATION_FAILED");
  });
});

describe("rule 1: status flow", () => {
  it("walks the whole lifecycle and keeps the resolution", async () => {
    const { data } = await (await get(await createIn("completed"))).json();
    expect(data).toMatchObject({ status: "completed", resolution: "refund", refundAmount: 499.5 });
  });

  it("refuses to jump from open to completed", async () => {
    const reference = await createIn("open");
    const error = await expectError(await move(reference, { to: "completed" }), 409, "ILLEGAL_TRANSITION");
    expect(error.details.allowed).toEqual(["in_review"]);
    expect((await (await get(reference)).json()).data.status).toBe("open");
  });

  it.each(["rejected", "completed"])("moves nothing out of %s", async (status) => {
    const reference = await createIn(status);
    await expectError(await move(reference, { to: "in_review" }), 409, "ILLEGAL_TRANSITION");
  });

  it("lets only one of two agents decide the same request", async () => {
    const reference = await createIn("in_review");
    const responses = await Promise.all([
      move(reference, { to: "approved", resolution: "replacement" }),
      move(reference, { to: "rejected" }),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
  });
});

describe("rule 2: approval needs a resolution", () => {
  it.each([
    [{}, "RESOLUTION_REQUIRED"],
    [{ resolution: "refund" }, "REFUND_AMOUNT_REQUIRED"],
    [{ resolution: "refund", refundAmount: 0 }, "REFUND_AMOUNT_REQUIRED"],
    [{ resolution: "refund", refundAmount: -5 }, "REFUND_AMOUNT_REQUIRED"],
    [{ resolution: "replacement", refundAmount: 10 }, "REFUND_AMOUNT_NOT_ALLOWED"],
    [{ resolution: "store_credit", refundAmount: 10 }, "REFUND_AMOUNT_NOT_ALLOWED"],
    [{ resolution: "voucher" }, "VALIDATION_FAILED"],
    [{ resolution: "refund", refundAmount: 1.999 }, "VALIDATION_FAILED"],
    [{ resolution: "refund", refundAmount: "10" }, "VALIDATION_FAILED"],
  ])("refuses %j", async (body, code) => {
    const reference = await createIn("in_review");
    await expectError(await move(reference, { to: "approved", ...body }), 422, code);
  });

  it("accepts each resolution", async () => {
    for (const body of [{ resolution: "refund", refundAmount: 0.01 }, { resolution: "replacement" }, { resolution: "store_credit" }]) {
      const reference = await createIn("in_review", { orderNumber: body.resolution });
      expect((await move(reference, { to: "approved", ...body })).status).toBe(200);
    }
  });

  it("refuses a resolution on any other move", async () => {
    const reference = await createIn("in_review");
    await expectError(await move(reference, { to: "rejected", resolution: "refund" }), 422, "RESOLUTION_NOT_ALLOWED");
  });
});

describe("rule 3: one live request per item", () => {
  it.each(["open", "in_review", "approved"])("refuses a second while the first is %s", async (status) => {
    const reference = await createIn(status);
    const error = await expectError(
      await create({ orderNumber: "ord-1", itemSku: "shoe-7", customerEmail: "other@example.com" }),
      409,
      "DUPLICATE_LIVE_REQUEST",
    );
    expect(error.details.existingReference).toBe(reference);
  });

  it.each(["rejected", "completed"])("allows a new one once the first is %s", async (status) => {
    await createIn(status);
    expect((await create()).status).toBe(201);
  });

  it("allows a different item on the same order", async () => {
    await create();
    expect((await create({ itemSku: "SOCK-1" })).status).toBe(201);
  });

  it("holds when many are sent at once", async () => {
    const responses = await Promise.all(Array.from({ length: 8 }, () => create()));
    const statuses = responses.map((response) => response.status);
    expect(statuses.filter((status) => status === 201)).toHaveLength(1);
    expect(statuses.filter((status) => status === 409)).toHaveLength(7);
  });

  it("cannot be sidestepped by editing", async () => {
    await create();
    const other = await createIn("open", { orderNumber: "ORD-2" });
    await expectError(await edit(other, { orderNumber: "ORD-1" }), 409, "DUPLICATE_LIVE_REQUEST");
  });
});

describe("rule 4: locked once decided", () => {
  it.each(["open", "in_review"])("allows edits while %s and leaves other fields alone", async (status) => {
    const reference = await createIn(status, { customerPhone: "+91 98765 43210" });
    const { data } = await (await edit(reference, { quantity: 3 })).json();
    expect(data).toMatchObject({ quantity: 3, customerName: "Asha Rao", customerPhone: "+91 98765 43210", status });
  });

  it.each(["approved", "rejected", "completed"])("refuses edits but takes notes once %s", async (status) => {
    const reference = await createIn(status);
    await expectError(await edit(reference, { quantity: 3 }), 409, "REQUEST_LOCKED");
    expect((await note(reference, { body: "Still allowed" })).status).toBe(201);
  });

  it("refuses to change the status through an edit", async () => {
    await expectError(await edit(await createIn("open"), { status: "completed" }), 422, "VALIDATION_FAILED");
  });

  it("refuses an edit with nothing in it", async () => {
    await expectError(await edit(await createIn("open"), {}), 422, "VALIDATION_FAILED");
  });
});

describe("rule 5: removal", () => {
  it.each(["open", "rejected"])("takes a request that is %s off the desk and keeps the row", async (status) => {
    const reference = await createIn(status);
    const response = await remove(reference);
    expect(response.status).toBe(204);

    await expectError(await get(reference), 404, "REQUEST_NOT_FOUND");
    await expectError(await note(reference, { body: "hello" }), 404, "REQUEST_NOT_FOUND");
    await expectError(await remove(reference), 404, "REQUEST_NOT_FOUND");
    expect((await (await list()).json()).pagination.total).toBe(0);

    const { rows } = await getPool().query("SELECT removed_at FROM return_requests WHERE reference = $1", [reference]);
    expect(rows[0].removed_at).toBeInstanceOf(Date);
  });

  it.each(["in_review", "approved", "completed"])("refuses while %s", async (status) => {
    await expectError(await remove(await createIn(status)), 409, "REQUEST_NOT_REMOVABLE");
  });

  it("frees the item for a new request", async () => {
    await remove(await createIn("open"));
    expect((await create()).status).toBe(201);
  });
});

describe("finding a request", () => {
  beforeEach(async () => {
    for (let n = 1; n <= 12; n++) {
      await createIn(n % 2 ? "open" : "in_review", {
        orderNumber: `ORD-${n}`,
        customerName: n <= 6 ? `Asha ${n}` : `Vikram ${n}`,
        customerEmail: `person${n}@example.com`,
        reason: n % 3 ? "damaged" : "changed_mind",
      });
    }
  });
  const orders = async (query: string) =>
    (await (await list(query)).json()).data.map((request: { orderNumber: string }) => request.orderNumber);

  it("combines search, both filters, sorting and paging", async () => {
    const filters = "?search=asha&status=open&reason=damaged&sort=customerName&order=asc&pageSize=1";
    // Asha 1, 3 and 5 are open. Of those, 3 is not damaged.
    expect(await orders(`${filters}&page=1`)).toEqual(["ORD-1"]);
    expect(await orders(`${filters}&page=2`)).toEqual(["ORD-5"]);
    expect((await (await list(filters)).json()).pagination).toEqual({ page: 1, pageSize: 1, total: 2, totalPages: 2 });
  });

  it("counts every status for the search and reason, whichever status is chosen", async () => {
    // Asha 3 and 6 are the two that are not damaged.
    const { statusCounts, pagination } = await (await list("?search=asha&reason=damaged&status=open")).json();
    expect(statusCounts).toEqual({ open: 2, in_review: 2, approved: 0, rejected: 0, completed: 0 });
    expect(pagination.total).toBe(2);
  });

  it("finds by order, email and reference", async () => {
    expect(await orders("?search=ord-12")).toEqual(["ORD-12"]);
    expect(await orders("?search=PERSON7@")).toEqual(["ORD-7"]);
    const { reference } = (await (await list("?search=ord-12")).json()).data[0];
    expect(await orders(`?search=${reference.toLowerCase()}`)).toEqual(["ORD-12"]);
  });

  it("finds by item name, and by phone number however it is spaced", async () => {
    const phone = await createIn("open", { itemSku: "P", itemName: "Desk lamp", customerPhone: "+91 98221 73350" });
    await createIn("open", { itemSku: "Q" });
    for (const term of ["desk", "9822173350", "98221 73350", "%2B91 98221-73350"]) {
      const { data } = await (await list(`?search=${term}`)).json();
      expect(data.map((row: { reference: string }) => row.reference)).toEqual([phone]);
    }
  });

  it("says what is wrong with a page of 0", async () => {
    const { message } = await expectError(await list("?page=0"), 400, "INVALID_QUERY");
    expect(message).toContain("Page must be a whole number from 1 to 1000000.");
  });

  it("covers every row exactly once across pages, even when the sort value ties", async () => {
    const pages = await Promise.all([1, 2, 3].map((page) => orders(`?sort=status&pageSize=5&page=${page}`)));
    expect(new Set(pages.flat()).size).toBe(12);
  });

  it("treats % and _ as ordinary characters", async () => {
    expect(await orders("?search=%25")).toEqual([]);
    expect(await orders("?search=ORD_1")).toEqual([]);
  });

  it("returns an empty page past the end, with the true total", async () => {
    const body = await (await list("?page=99")).json();
    expect(body.data).toEqual([]);
    expect(body.pagination.total).toBe(12);
  });

  it.each(["?status=lost", "?page=0", "?page=x", "?pageSize=1000", "?sort=id;drop", "?stauts=open"])(
    "refuses %s",
    async (query) => {
      await expectError(await list(query), 400, "INVALID_QUERY");
    },
  );
});

describe("finding requests that have waited", () => {
  it("lists only unfinished requests older than the given number of days", async () => {
    const waiting = await createIn("in_review", { itemSku: "A" });
    const closed = await createIn("rejected", { itemSku: "B" });
    await createIn("open", { itemSku: "C" });
    await getPool().query(
      "UPDATE return_requests SET created_at = now() - interval '8 days' WHERE reference = ANY($1)",
      [[waiting, closed]],
    );
    const { data, pagination } = await (await list("?waitingOverDays=7")).json();
    expect(data.map((row: { reference: string }) => row.reference)).toEqual([waiting]);
    expect(pagination.total).toBe(1);
  });
});

describe("checking for a live request before saving", () => {
  it("finds it whatever the case, and stops finding it once it is closed", async () => {
    const reference = await createIn("in_review");
    expect((await (await findLive("orderNumber=ord-1&itemSku=shoe-7")).json()).data.reference).toBe(reference);
    await move(reference, { to: "rejected" });
    expect((await (await findLive("orderNumber=ord-1&itemSku=shoe-7")).json()).data).toBeNull();
  });

  it("needs both the order and the item", async () => {
    await expectError(await findLive("orderNumber=ORD-1"), 400, "INVALID_QUERY");
  });
});

describe("dashboard", () => {
  const dashboard = async () => (await (await dashboardRoute.GET(send("GET"), undefined)).json()).data;

  it("is all zeros when the desk is empty", async () => {
    expect(await dashboard()).toMatchObject({
      total: 0,
      waiting: { upTo3Days: 0, upTo7Days: 0, upTo14Days: 0, over14Days: 0 },
      refunds: { toPay: 0, paid: 0 },
      longestWaiting: [],
    });
  });

  it("adds up what is on the desk and leaves out removed requests", async () => {
    const old = await createIn("in_review", { itemSku: "A", reason: "damaged" });
    await getPool().query("UPDATE return_requests SET created_at = now() - interval '8 days' WHERE reference = $1", [old]);
    await createIn("approved", { itemSku: "B" });
    await createIn("completed", { itemSku: "C" });
    await createIn("rejected", { itemSku: "D" });
    await remove(await createIn("open", { itemSku: "E" }));

    const data = await dashboard();
    expect(data).toMatchObject({
      total: 4,
      waiting: { upTo3Days: 1, upTo7Days: 0, upTo14Days: 1, over14Days: 0 },
      refunds: { toPay: 499.5, paid: 499.5 },
      reasons: { damaged: 1, size_issue: 3, wrong_item: 0 },
      resolutions: { refund: 2, replacement: 0, store_credit: 0 },
    });
    expect(data.longestWaiting.map((row: { reference: string }) => row.reference)).toEqual([old]);
  });
});

describe("notes", () => {
  it("saves a note given with a status change", async () => {
    const reference = await createIn("in_review");
    const { data } = await (await move(reference, { to: "rejected", note: "Rejected: worn" })).json();
    expect(data.notes.map((entry: { body: string }) => entry.body)).toEqual(["Rejected: worn"]);
  });

  it("does not save the note when the status change is refused", async () => {
    const reference = await createIn("open");
    await expectError(await move(reference, { to: "rejected", note: "No" }), 409, "ILLEGAL_TRANSITION");
    expect((await (await get(reference)).json()).data.notes).toEqual([]);
  });

  it("lists notes in the order they were written", async () => {
    const reference = await createIn("open");
    for (const body of ["first", "second", "third"]) await note(reference, { body });
    const { data } = await (await get(reference)).json();
    expect(data.notes.map((entry: { body: string }) => entry.body)).toEqual(["first", "second", "third"]);
  });

  it("refuses a blank note", async () => {
    await expectError(await note(await createIn("open"), { body: "  " }), 422, "VALIDATION_FAILED");
  });
});

describe("addresses and methods", () => {
  it.each(["RET-999999999", "nonsense", "RET-1\0"])("answers 404 for %j", async (reference) => {
    await expectError(await get(reference), 404, "REQUEST_NOT_FOUND");
  });

  it("answers JSON for an unknown address and for a method that is not supported", async () => {
    await expectError(await unknownRoute.GET(send("GET"), undefined), 404, "ROUTE_NOT_FOUND");
    const response = await listRoute.PUT();
    expect(response.headers.get("Allow")).toBe("GET, POST");
    await expectError(response, 405, "METHOD_NOT_ALLOWED");
  });
});
