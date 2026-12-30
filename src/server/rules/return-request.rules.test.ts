import { describe, expect, it } from "vitest";
import { STATUSES, type Status } from "@/constants/return-request";
import { allowedActions, assertTransition } from "./return-request.rules";

const LEGAL: [Status, Status][] = [
  ["open", "in_review"],
  ["in_review", "approved"],
  ["in_review", "rejected"],
  ["approved", "completed"],
];
const ALL_PAIRS = STATUSES.flatMap((from) => STATUSES.map((to): [Status, Status] => [from, to]));

describe("status flow", () => {
  it.each(ALL_PAIRS)("%s to %s", (from, to) => {
    const legal = LEGAL.some(([a, b]) => a === from && b === to);
    if (legal) expect(() => assertTransition(from, to)).not.toThrow();
    else expect(() => assertTransition(from, to)).toThrow("cannot move to");
  });
});

it("offers nothing on a completed request", () => {
  expect(allowedActions("completed")).toEqual({ transitions: [], edit: false, remove: false });
});
