-- Search also covers item names and phone numbers. Phone numbers are compared by their
-- digits, so '9822173350' finds '+91 98221 73350'. The expression has to match the one in
-- buildWhere, or Postgres cannot use the index.
CREATE INDEX return_requests_search_item_and_phone
  ON return_requests
  USING gin (
    item_name gin_trgm_ops,
    regexp_replace(customer_phone, '\D', '', 'g') gin_trgm_ops
  );
