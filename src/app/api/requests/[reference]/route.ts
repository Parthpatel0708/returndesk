import { methodNotAllowed, route } from "@/server/http";
import { getRequest, removeRequest, updateRequest } from "@/server/services/return-request.service";
import { parseBody } from "@/server/validators/parse";
import { updateRequestSchema } from "@/server/validators/return-request.validator";

type Context = RouteContext<"/api/requests/[reference]">;

export const GET = route<Context>(async (_request, { params }) => {
  const { reference } = await params;
  return Response.json({ data: await getRequest(reference) });
});

export const PATCH = route<Context>(async (request, { params }) => {
  const { reference } = await params;
  const changes = await parseBody(request, updateRequestSchema);
  return Response.json({ data: await updateRequest(reference, changes) });
});

export const DELETE = route<Context>(async (_request, { params }) => {
  const { reference } = await params;
  await removeRequest(reference);
  return new Response(null, { status: 204 });
});

const refuse = methodNotAllowed("GET, PATCH, DELETE");
export { refuse as POST, refuse as PUT };
