import { methodNotAllowed, route } from "@/server/http";
import { getDashboard } from "@/server/services/dashboard.service";

export const GET = route(async () => Response.json({ data: await getDashboard() }));

const refuse = methodNotAllowed("GET");
export { refuse as POST, refuse as PUT, refuse as PATCH, refuse as DELETE };
