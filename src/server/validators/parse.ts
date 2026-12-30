import { z } from "zod";
import { ApiError } from "@/server/errors";

/** Groups validation messages by field: { fields: { quantity: ["..."] } }. */
function describeIssues(error: z.ZodError) {
  const { formErrors, fieldErrors } = z.flattenError(error);
  return formErrors.length ? { fields: fieldErrors, general: formErrors } : { fields: fieldErrors };
}

export async function parseBody<Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
): Promise<z.output<Schema>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "The request body is not valid JSON.");
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(422, "VALIDATION_FAILED", "Some fields need attention.", describeIssues(result.error));
  }
  return result.data;
}

export function parseQuery<Schema extends z.ZodType>(request: Request, schema: Schema): z.output<Schema> {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const result = schema.safeParse(params);
  if (!result.success) {
    const reasons = result.error.issues.map((issue) => issue.message).join(" ");
    throw new ApiError(400, "INVALID_QUERY", `The list could not be loaded. ${reasons}`, describeIssues(result.error));
  }
  return result.data;
}
