import { z } from "zod";
import { REASONS, RESOLUTIONS, STATUSES } from "@/constants/return-request";

// These schemas check the shape of what a caller sends. Whether an action is legal for a
// request in its current state is decided in rules/return-request.rules.ts.
// Strict objects refuse unknown fields, so a caller who sends `status` or `reference`
// where it has no effect is told so.

const text = (label: string, max: number) =>
  z
    .string(`${label} is required.`)
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} can be at most ${max} characters.`)
    // Postgres text columns cannot store the NUL character.
    .refine((value) => !value.includes("\0"), `${label} contains a character that cannot be stored.`);

const detailsSchema = z.strictObject({
  customerName: text("Customer name", 120),
  customerEmail: text("Email", 254).toLowerCase().pipe(z.email("Enter a valid email address.")),
  customerPhone: z
    .string("Phone must be text.")
    .trim()
    .regex(/^\+?[\d\s()-]{7,20}$/, "Enter a valid phone number.")
    .nullable(),
  orderNumber: text("Order number", 40).toUpperCase(),
  itemSku: text("Item SKU", 60).toUpperCase(),
  itemName: text("Item name", 200),
  quantity: z
    .number("Quantity must be a number.")
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(999, "Quantity can be at most 999."),
  reason: z.enum(REASONS, `Choose a reason. The accepted values are ${REASONS.join(", ")}.`),
});

export const createRequestSchema = detailsSchema.extend({
  customerPhone: detailsSchema.shape.customerPhone.default(null),
});

export const updateRequestSchema = detailsSchema
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, "Send at least one field to change.");

export const transitionSchema = z.strictObject({
  to: z.enum(STATUSES, `Status must be one of: ${STATUSES.join(", ")}.`),
  resolution: z
    .enum(RESOLUTIONS, `Resolution must be one of: ${RESOLUTIONS.join(", ")}.`)
    .nullable()
    .default(null),
  refundAmount: z
    .number("Refund amount must be a number.")
    .multipleOf(0.01, "Refund amount can have at most two decimal places.")
    .max(99_999_999.99, "Refund amount is too large.")
    .nullable()
    .default(null),
  // Saved with the change, for example to say why a request was rejected.
  note: text("Note", 2000).optional(),
});

export const noteSchema = z.strictObject({ body: text("Note", 2000) });

const wholeNumber = (label: string, min: number, max: number) => {
  const message = `${label} must be a whole number from ${min} to ${max}.`;
  return z.coerce.number(message).int(message).min(min, message).max(max, message);
};

export const listQuerySchema = z.strictObject({
  search: z
    .string()
    .trim()
    .max(200, "Search can be at most 200 characters.")
    .refine((value) => !value.includes("\0"), "Search contains a character that cannot be stored.")
    .default(""),
  status: z.enum(STATUSES, `Status must be one of: ${STATUSES.join(", ")}.`).optional(),
  reason: z.enum(REASONS, `Reason must be one of: ${REASONS.join(", ")}.`).optional(),
  waitingOverDays: wholeNumber("Waiting days", 0, 3650).optional(),
  sort: z
    .enum(
      ["createdAt", "updatedAt", "customerName", "itemName", "orderNumber", "status"],
      "Sort must be createdAt, updatedAt, customerName, itemName, orderNumber or status.",
    )
    .default("createdAt"),
  order: z.enum(["asc", "desc"], "Order must be asc or desc.").default("desc"),
  page: wholeNumber("Page", 1, 1_000_000).default(1),
  pageSize: wholeNumber("Page size", 1, 100).default(10),
});

export const liveQuerySchema = detailsSchema.pick({ orderNumber: true, itemSku: true });

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type UpdateRequestInput = z.infer<typeof updateRequestSchema>;
export type TransitionInput = z.infer<typeof transitionSchema>;
export type LiveQuery = z.infer<typeof liveQuerySchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
