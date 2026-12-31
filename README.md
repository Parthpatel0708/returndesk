# ReturnDesk

A returns desk for a small online store. A support agent raises return requests, finds them, reviews them, approves or rejects them, leaves notes and closes them out.

**Live app:** https://returndesk-five-livid.vercel.app

Built with Next.js (App Router), React, TypeScript, PostgreSQL and Tailwind CSS.

## Run it on your machine

You need Node.js 22.12 or newer, and PostgreSQL 16, either through Docker or your own server.

```bash
npm install
cp .env.example .env
docker compose up -d --wait   # starts Postgres on port 5433, clear of one you may already run
npm run db:seed               # creates the tables and adds 40 requests
npm run dev                   # http://localhost:3000
```

**Without Docker:** create a database, put its connection string in `DATABASE_URL` in `.env`, and skip the `docker compose` line. The first migration turns on the `pg_trgm` extension, which comes with a normal PostgreSQL install and is available on Neon and Supabase.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app for development |
| `npm run build`, then `npm start` | Builds and runs the production version |
| `npm run db:migrate` | Creates or updates the tables, without adding data |
| `npm run db:seed` | Runs the migrations, then fills an empty database. It refuses to touch one that already has requests |
| `npm test` | Runs the tests. They need `TEST_DATABASE_URL`, and they empty that database |
| `npm run typecheck`, `npm run lint` | Check types and code style |

To start again with the Docker database, run `docker compose down -v`. This deletes all of its data. Then repeat the steps from `docker compose up`.

| Variable | Used for |
| --- | --- |
| `DATABASE_URL` | The app, the migrations and the seed script |
| `TEST_DATABASE_URL` | The tests only. Docker creates this second database for you |

## How the code is organised

```
db/
  migrations/          the schema, as plain SQL
  migrate.mjs          applies migrations that have not run yet
  seed.mjs             example data
src/
  app/                 pages
  app/api/             route handlers: read the request, call a service, send the answer
  server/
    validators/        is the input well formed?
    services/          what an agent can do, and what belongs in one transaction
    rules/             is this action legal right now?
    repositories/      every SQL statement
    db.ts, http.ts, errors.ts
  components/          React components
  hooks/, lib/         fetching and formatting in the browser
  constants/, types/   names shared by the server and the interface
tests/                 API tests that run against a real Postgres
```

A call goes route, service, repository. The service asks the rules before it saves anything.

## The business rules

| Rule | Checked in | Also guaranteed by Postgres |
| --- | --- | --- |
| 1. Status flow | `TRANSITIONS` in `return-request.rules.ts`, with the row locked | |
| 2. Approval needs a resolution | `assertResolution` | `resolution_matches_status` and `refund_amount_matches_resolution` |
| 3. One live request per item | | The partial unique index `one_live_request_per_item` |
| 4. Locked once decided | `assertEditable`, with the row locked | |
| 5. Removal | `assertRemovable`, with the row locked | `removed_only_when_open_or_rejected` |

## API

| Method and path | What it does | Success |
| --- | --- | --- |
| `GET /api/requests` | Lists requests | 200 |
| `POST /api/requests` | Raises a request | 201 |
| `GET /api/requests/live?orderNumber=&itemSku=` | The live request for an item, or `null` | 200 |
| `GET /api/requests/:reference` | One request, its notes and its `allowedActions` | 200 |
| `PATCH /api/requests/:reference` | Corrects customer or item details | 200 |
| `DELETE /api/requests/:reference` | Takes it off the desk | 204 |
| `POST /api/requests/:reference/transitions` | Moves it to another status | 200 |
| `POST /api/requests/:reference/notes` | Adds a note | 201 |
| `GET /api/dashboard` | The figures on the dashboard | 200 |

The list takes `search` (customer name, email or phone, item name, order or reference), `status`, `reason`, `waitingOverDays` (unfinished requests raised longer ago than that), `sort` (`createdAt`, `updatedAt`, `customerName`, `itemName`, `orderNumber`, `status`), `order` (`asc`, `desc`), `page` and `pageSize` (up to 100). They all combine.

Values are `open`, `in_review`, `approved`, `rejected`, `completed` for status; `damaged`, `wrong_item`, `size_issue`, `not_as_described`, `changed_mind` for reason; and `refund`, `replacement`, `store_credit` for resolution.

A transition can carry a `note`, which is saved in the same transaction as the change. The interface uses it for the reason when rejecting.

```bash
curl -X POST localhost:3000/api/requests -H 'Content-Type: application/json' -d '{
  "customerName": "Asha Rao", "customerEmail": "asha@example.com", "customerPhone": "+91 98765 43210",
  "orderNumber": "ORD-1", "itemSku": "SHO-RUN-08", "itemName": "Running shoes",
  "quantity": 1, "reason": "size_issue"
}'

# RET-1002 is In Review in the seed data
curl -X POST localhost:3000/api/requests/RET-1002/transitions -H 'Content-Type: application/json' \
  -d '{ "to": "approved", "resolution": "refund", "refundAmount": 499.50 }'
```

Answers with content put it under `data`, and the list adds `pagination` and `statusCounts`, the number of matches in each status for the current search, reason and waiting time. Every refusal has one shape:

```json
{
  "error": {
    "code": "ILLEGAL_TRANSITION",
    "message": "A request that is Open cannot move to Completed. From here it can only move to In Review.",
    "details": { "from": "open", "to": "completed", "allowed": ["in_review"] }
  }
}
```

| Status | Codes | Meaning |
| --- | --- | --- |
| 400 | `INVALID_JSON`, `INVALID_QUERY` | The request could not be read |
| 404 | `REQUEST_NOT_FOUND`, `ROUTE_NOT_FOUND` | Nothing at this address, or it was taken off the desk |
| 405 | `METHOD_NOT_ALLOWED` | The address exists but does not take this method |
| 409 | `ILLEGAL_TRANSITION`, `DUPLICATE_LIVE_REQUEST`, `REQUEST_LOCKED`, `REQUEST_NOT_REMOVABLE` | The input is fine, but the current state does not allow it |
| 422 | `VALIDATION_FAILED`, `RESOLUTION_REQUIRED`, `RESOLUTION_NOT_ALLOWED`, `REFUND_AMOUNT_REQUIRED`, `REFUND_AMOUNT_NOT_ALLOWED` | The input itself is wrong. `details.fields` names each field where that applies |
| 500, 503 | `INTERNAL_ERROR`, `DATABASE_UNAVAILABLE` | Our fault, not the caller's |

## Design decisions

**Plain SQL instead of an ORM.** The rules depend on a partial unique index, check constraints and row locks. SQL states those directly, and every query is in one file. The cost is that the row types are written by hand.

**Rule 3 is an index, not a lookup.** Looking for an existing request and then inserting leaves a gap in which a second agent can do the same. The index has no gap. The service turns its refusal into a 409 that names the live request.

**The form warns about a duplicate early, but does not decide.** Once the order and SKU are typed it asks `/api/requests/live`. The answer can be out of date a moment later, so saving still relies on the index.

**Rows are locked while a rule is checked.** Status changes, edits and removals read the row with `SELECT ... FOR UPDATE` in a transaction. If two agents decide the same request at once, the second waits and is then refused, because the request has already moved.

**Transitions are their own endpoint.** Approving carries extra data and has its own rules, so it is not an ordinary field edit. `PATCH` refuses `status` instead of ignoring it.

**The server says what is allowed.** Each request comes with `allowedActions`, worked out by the same code that enforces the rules. The interface draws its buttons from that and holds no copy of the rules. The forms do not repeat the validation either: the server's message for each field appears beside it.

**One query gives the total and the tab counts.** The list counts matches grouped by status, so each tab shows its number, and the total for paging comes from the same rows.

**The reference is made from the row's id.** `RET-1001` is a generated column, so it is unique without retries and cannot be sent in. References are easy to guess, so once there is a login, access has to be checked on every request.

**Customer and item details sit on the request.** The brief describes no order system or product catalogue, so there is nothing to link to. In a real store, `order_number` and `item_sku` would become foreign keys.

**Removal sets `removed_at`.** A request keeps its real status, and the queries that read a request leave out removed ones.

**Page numbers use `LIMIT` and `OFFSET`.** Agents need a total and a page number. Offsets slow down on very deep pages, where paging by the last row seen would be better. A trigram index serves the "contains" search, and the id breaks ties so no row appears on two pages.

**The list keeps its state in the address.** Refresh, Back and sharing a filtered list all work. Search waits 300 ms after the last key. The browser tab also remembers the last list address, so "All requests" on a request leads back to the same place.

**The dashboard is an extra.** The brief does not ask for it. It shows an agent what has waited too long and which refunds are still to pay. The figures are added up in SQL, not in the browser, and the charts are plain SVG and CSS, so no chart library is needed.

**Three small interface libraries.** Radix Dialog and Radix Select handle focus and the keyboard, which are easy to get wrong by hand. The dropdowns are not native ones, because phones replace those with their own popup. Remix Icon supplies the icons and Sonner the short confirmation messages. The rest of the interface is React and Tailwind.

**The look takes its cues from myfrido.com.** ReturnDesk is its own product with its own name, but it uses the same open-source typeface, Outfit, and similar yellow, corner and button styles, set as colour names in `globals.css`. Secondary text and links are darker than on the store so that they pass WCAG AA contrast. Next.js downloads the font at build time and serves it itself.

## Assumptions

- There is no login, because the brief does not mention one. Notes therefore have no author.
- An item is identified by its SKU. Order numbers and SKUs are stored in upper case, so a change of case does not get around rule 3.
- Rule 3 applies to the order and item, whatever customer details are typed, because an order belongs to one customer.
- An Open request that was removed no longer counts as live, so the item can be raised again.
- Rule 3 also applies when an edit changes the order number or SKU.
- A request counts as waiting from the day it was raised until it is Rejected or Completed. The list marks it after 7 days. The brief gives no limit, so this is one constant, `WAITING_LIMIT_DAYS`.
- The interface asks for a reason when rejecting. The API accepts a rejection without one, because the brief does not require it.
- Email and phone are both required, so an agent always has two ways to reach the customer. The API enforces this. The column still allows an empty phone, for requests raised before the rule was added.
- Refunds are in Indian rupees, with at most two decimal places. There is no upper check against the item's price, because the app does not know it.
- A removed request answers 404, the same as one that never existed.
- Adding a note does not change "Last changed", which covers the details and the status.

## What is not done

- **Login and roles.** Anyone who can open the app can use it.
- **Status history.** The current status and the last change are stored, but not when each step happened or who took it.
- **Edit conflicts.** If two agents edit the same open request, the later save wins.
- **Browser tests.** The API and rules have automated tests. The interface was checked by hand and with a throwaway script that is not in this repository.
- **Badly encoded addresses.** One such as `/api/requests/%E0%A4%A` is refused by Next.js before it reaches this code, so that answer is not in the JSON error shape.

Next I would add login with a named author on notes, and then a status history table written in the same transaction as each change.

## Time spent

About 10 hours.
