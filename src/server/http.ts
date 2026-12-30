import { ApiError } from "./errors";

type RouteHandler<Context> = (request: Request, context: Context) => Promise<Response>;

/** Wraps a route so that every failure leaves as { error: { code, message, details? } }. */
export function route<Context>(handler: RouteHandler<Context>): RouteHandler<Context> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      if (error instanceof ApiError) return errorResponse(error);
      console.error(`${request.method} ${request.url} failed`, error);
      if (isDatabaseUnavailable(error)) {
        return errorResponse(
          new ApiError(503, "DATABASE_UNAVAILABLE", "The database cannot be reached right now. Try again shortly."),
        );
      }
      return errorResponse(new ApiError(500, "INTERNAL_ERROR", "Something went wrong on the server."));
    }
  };
}

/** Next.js answers unsupported methods with an empty body. This keeps the usual error shape. */
export function methodNotAllowed(allow: string) {
  return async () =>
    errorResponse(new ApiError(405, "METHOD_NOT_ALLOWED", `This address only supports ${allow}.`), { Allow: allow });
}

function errorResponse({ status, code, message, details }: ApiError, headers?: HeadersInit) {
  return Response.json({ error: { code, message, details } }, { status, headers });
}

const UNAVAILABLE_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ENOTFOUND",
  "ETIMEDOUT",
  "57P01", // the server is shutting down
  "57P03", // the server is starting up
  "53300", // too many connections
]);

function isDatabaseUnavailable(error: unknown) {
  return error instanceof Error && "code" in error && UNAVAILABLE_CODES.has(String(error.code));
}
