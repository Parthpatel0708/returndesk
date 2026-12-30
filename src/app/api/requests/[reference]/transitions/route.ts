import { methodNotAllowed, route } from "@/server/http";
import { transitionRequest } from "@/server/services/return-request.service";
import { parseBody } from "@/server/validators/parse";
import { transitionSchema } from "@/server/validators/return-request.validator";

export const POST = route<RouteContext<"/api/requests/[reference]/transitions">>(async (request, { params }) => {
  const { reference } = await params;
  const transition = await parseBody(request, transitionSchema);
  return Response.json({ data: await transitionRequest(reference, transition) });
});

const refuse = methodNotAllowed("POST");
export { refuse as GET, refuse as PUT, refuse as PATCH, refuse as DELETE };
