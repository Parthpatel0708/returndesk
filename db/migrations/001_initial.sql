-- pg_trgm lets an index serve "contains" searches (ILIKE '%term%').
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Declared in lifecycle order, so ORDER BY status sorts Open first and Completed last.
CREATE TYPE return_status AS ENUM ('open', 'in_review', 'approved', 'rejected', 'completed');
CREATE TYPE return_reason AS ENUM ('damaged', 'wrong_item', 'size_issue', 'not_as_described', 'changed_mind');
CREATE TYPE return_resolution AS ENUM ('refund', 'replacement', 'store_credit');

CREATE TABLE return_requests (
  id             integer GENERATED ALWAYS AS IDENTITY (START WITH 1001) PRIMARY KEY,
  -- Derived from the id, so it is unique and nobody can type one in.
  reference      text GENERATED ALWAYS AS ('RET-' || id) STORED UNIQUE,

  customer_name  text NOT NULL CHECK (btrim(customer_name) <> ''),
  customer_email text NOT NULL CHECK (btrim(customer_email) <> ''),
  customer_phone text,

  -- Stored trimmed and in upper case, so 'ord-1' and 'ORD-1' cannot count as two orders.
  order_number   text NOT NULL CHECK (order_number <> '' AND order_number = upper(btrim(order_number))),
  item_sku       text NOT NULL CHECK (item_sku <> '' AND item_sku = upper(btrim(item_sku))),
  item_name      text NOT NULL CHECK (btrim(item_name) <> ''),
  quantity       integer NOT NULL CHECK (quantity > 0),
  reason         return_reason NOT NULL,

  status         return_status NOT NULL DEFAULT 'open',
  resolution     return_resolution,
  refund_amount  numeric(10, 2) CHECK (refund_amount > 0),

  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  -- Set when a request is taken off the desk. The row itself is never deleted.
  removed_at     timestamptz,

  -- Rule 2: approved and completed requests have a resolution, and no others do.
  CONSTRAINT resolution_matches_status
    CHECK ((status IN ('approved', 'completed')) = (resolution IS NOT NULL)),
  -- Rule 2: a refund has an amount, and nothing else does.
  -- IS NOT DISTINCT FROM gives false, not NULL, when resolution is NULL.
  CONSTRAINT refund_amount_matches_resolution
    CHECK ((resolution IS NOT DISTINCT FROM 'refund') = (refund_amount IS NOT NULL)),
  -- Rule 5: only open or rejected requests can be off the desk.
  CONSTRAINT removed_only_when_open_or_rejected
    CHECK (removed_at IS NULL OR status IN ('open', 'rejected'))
);

-- Rule 3: one live request per item on an order. Being an index, it also holds when
-- two agents submit at the same moment.
CREATE UNIQUE INDEX one_live_request_per_item
  ON return_requests (order_number, item_sku)
  WHERE status NOT IN ('rejected', 'completed') AND removed_at IS NULL;

-- The default list: newest first, only what is on the desk.
CREATE INDEX return_requests_newest
  ON return_requests (created_at DESC, id DESC)
  WHERE removed_at IS NULL;

-- The list narrowed to one status, newest first.
CREATE INDEX return_requests_by_status
  ON return_requests (status, created_at DESC, id DESC)
  WHERE removed_at IS NULL;

CREATE INDEX return_requests_search
  ON return_requests
  USING gin (reference gin_trgm_ops, order_number gin_trgm_ops, customer_name gin_trgm_ops, customer_email gin_trgm_ops);

CREATE TABLE request_notes (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id integer NOT NULL REFERENCES return_requests (id) ON DELETE RESTRICT,
  body       text NOT NULL CHECK (btrim(body) <> ''),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX request_notes_by_request ON request_notes (request_id, id);
