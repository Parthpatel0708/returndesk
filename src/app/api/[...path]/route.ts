import { ApiError } from "@/server/errors";
import { route } from "@/server/http";

// Without this, an unknown address under /api would get the HTML 404 page.
const notFound = route(async () => {
  throw new ApiError(404, "ROUTE_NOT_FOUND", "There is no API endpoint at this address.");
});

export { notFound as GET, notFound as POST, notFound as PUT, notFound as PATCH, notFound as DELETE };
