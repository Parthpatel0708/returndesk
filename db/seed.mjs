import { connect } from "./connect.mjs";
import { migrate } from "./migrate.mjs";

const STATUSES = ["open", "in_review", "approved", "rejected", "completed"];
const REASONS = ["damaged", "wrong_item", "size_issue", "not_as_described", "changed_mind"];
const RESOLUTIONS = ["refund", "replacement", "store_credit"];

const CUSTOMERS = [
  ["Aarav Mehta", "+91 98200 11021"],
  ["Diya Krishnan", "+91 99000 45218"],
  ["Kabir Singh Gill", "+91 98110 44736"],
  ["Meera Nair", "+91 94470 20918"],
  ["Rohan Deshpande", "+91 98900 31276"],
  ["Sara Fernandes", "+91 98221 73350"],
  ["Imran Qureshi", "+91 97020 65514"],
  ["Ananya Bose", "+91 98300 90127"],
];
const ITEMS = [
  ["MUG-350-BLU", "Stoneware mug, 350 ml, blue", 449],
  ["TEE-CRW-M", "Cotton crew T-shirt, medium", 799],
  ["LMP-DSK-01", "Folding desk lamp", 1899],
  ["BTL-750-STL", "Steel water bottle, 750 ml", 999],
  ["SHO-RUN-08", "Running shoes, UK 8", 3499],
  ["BAG-TOT-CNV", "Canvas tote bag", 599],
  ["NBK-A5-DOT", "Dotted notebook, A5", 349],
];
const FIRST_NOTE = {
  damaged: "Customer sent photos. The damage is clear in two of them.",
  wrong_item: "Packing slip matches the order, but the parcel held a different product.",
  size_issue: "Customer says it runs small and has not worn it outside.",
  not_as_described: "Customer says the colour is much darker than on the product page.",
  changed_mind: "Unopened, and still inside the return window.",
};
const LAST_NOTE = {
  in_review: "Asked the warehouse to confirm the stock count before deciding.",
  approved: "Pickup booked with the courier.",
  rejected: "Explained the decision to the customer by email.",
  completed: "Item received back at the warehouse. Nothing further to do.",
};

const HOUR = 60 * 60 * 1000;

/** 40 requests on the desk. Together they cover all 25 pairs of status and reason. */
function buildRequests(now) {
  return Array.from({ length: 40 }, (_, index) => {
    const round = Math.floor(index / STATUSES.length);
    const status = STATUSES[index % STATUSES.length];
    const reason = REASONS[(index + round) % REASONS.length];
    const [customerName, customerPhone] = CUSTOMERS[(index * 3) % CUSTOMERS.length];
    const [itemSku, itemName, price] = ITEMS[(index * 2) % ITEMS.length];
    const quantity = (index % 3) + 1;
    const decidedWithResolution = status === "approved" || status === "completed";
    const resolution = decidedWithResolution ? RESOLUTIONS[round % RESOLUTIONS.length] : null;
    // Oldest first, 17 hours apart, so references and dates run in the same order.
    const createdAt = new Date(now - (40 - index) * 17 * HOUR);

    const notes = [];
    if (index % 4 !== 0) notes.push([FIRST_NOTE[reason], new Date(createdAt.getTime() + 2 * HOUR)]);
    if (index % 4 !== 0 && LAST_NOTE[status]) {
      notes.push([LAST_NOTE[status], new Date(createdAt.getTime() + 9 * HOUR)]);
    }

    return {
      customerName,
      customerEmail: `${customerName.toLowerCase().replaceAll(" ", ".")}@example.com`,
      customerPhone,
      orderNumber: `ORD-${20410 + index * 7}`,
      itemSku,
      itemName,
      quantity,
      reason,
      status,
      resolution,
      refundAmount: resolution === "refund" ? price * quantity : null,
      createdAt,
      updatedAt: status === "open" ? createdAt : new Date(createdAt.getTime() + 8 * HOUR),
      removedAt: null,
      notes,
    };
  });
}

async function insertRequest(client, request) {
  const { rows } = await client.query(
    `INSERT INTO return_requests
       (customer_name, customer_email, customer_phone, order_number, item_sku, item_name, quantity,
        reason, status, resolution, refund_amount, created_at, updated_at, removed_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     RETURNING id`,
    [
      request.customerName,
      request.customerEmail,
      request.customerPhone,
      request.orderNumber,
      request.itemSku,
      request.itemName,
      request.quantity,
      request.reason,
      request.status,
      request.resolution,
      request.refundAmount,
      request.createdAt,
      request.updatedAt,
      request.removedAt,
    ],
  );
  for (const [body, createdAt] of request.notes) {
    await client.query("INSERT INTO request_notes (request_id, body, created_at) VALUES ($1, $2, $3)", [
      rows[0].id,
      body,
      createdAt,
    ]);
  }
}

async function seed(client) {
  await migrate(client);

  const { rows } = await client.query("SELECT EXISTS (SELECT 1 FROM return_requests) AS filled");
  if (rows[0].filled) {
    throw new Error("The database already has requests in it. Seed a clean database instead.");
  }

  const now = Date.now();
  const requests = buildRequests(now);
  // One more that was taken off the desk. It never appears in the app, only in the table.
  const removed = { ...requests[0], orderNumber: "ORD-20001", removedAt: new Date(now), updatedAt: new Date(now) };

  await client.query("BEGIN");
  try {
    for (const request of [...requests, removed]) await insertRequest(client, request);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
  console.log(`Added ${requests.length} requests to the desk, and 1 that has been taken off it.`);
}

const client = await connect();
try {
  await seed(client);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
