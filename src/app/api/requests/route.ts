import { methodNotAllowed, route } from "@/server/http";
import { createRequest, listRequests } from "@/server/services/return-request.service";
import { parseBody, parseQuery } from "@/server/validators/parse";
import { createRequestSchema, listQuerySchema } from "@/server/validators/return-request.validator";

export const GET = route(async (request) =>
  Response.json(await listRequests(parseQuery(request, listQuerySchema))),
);

export const POST = route(async (request) => {
  const data = await createRequest(await parseBody(request, createRequestSchema));
  return Response.json({ data }, { status: 201, headers: { Location: `/api/requests/${data.reference}` } });
});

const refuse = methodNotAllowed("GET, POST");
export { refuse as PUT, refuse as PATCH, refuse as DELETE };
