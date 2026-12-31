import { methodNotAllowed, route } from "@/server/http";
import { getLiveRequest } from "@/server/services/return-request.service";
import { parseQuery } from "@/server/validators/parse";
import { liveQuerySchema } from "@/server/validators/return-request.validator";

/** Lets the form warn about rule 3 early. Saving still checks it, through the unique index. */
export const GET = route(async (request) =>
  Response.json({ data: await getLiveRequest(parseQuery(request, liveQuerySchema)) }),
);

const refuse = methodNotAllowed("GET");
export { refuse as POST, refuse as PUT, refuse as PATCH, refuse as DELETE };
