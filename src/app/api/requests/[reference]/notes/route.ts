import { methodNotAllowed, route } from "@/server/http";
import { addNote } from "@/server/services/return-request.service";
import { parseBody } from "@/server/validators/parse";
import { noteSchema } from "@/server/validators/return-request.validator";

export const POST = route<RouteContext<"/api/requests/[reference]/notes">>(async (request, { params }) => {
  const { reference } = await params;
  const { body } = await parseBody(request, noteSchema);
  return Response.json({ data: await addNote(reference, body) }, { status: 201 });
});

const refuse = methodNotAllowed("POST");
export { refuse as GET, refuse as PUT, refuse as PATCH, refuse as DELETE };
