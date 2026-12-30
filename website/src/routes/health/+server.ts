import type { RequestHandler } from "./$types";

export const GET: RequestHandler = ({ locals }) => {
  // Uptime checks would fill the log. evlog still keeps the event when the request fails.
  locals.log.discard();
  return Response.json({ status: "ok" });
};
