/**
 * Liveness probe for the container platform (Docker, Swarm, Dokploy).
 *
 * Deliberately cheap: it says only that this Next.js server is up and able to
 * answer, and never touches the API or the database. A probe that depended on
 * them would take the website out of rotation whenever they hiccuped, which is
 * the opposite of what a health check is for — the pages handle a slow API on
 * their own.
 *
 * The answer is never cached: reading the request headers keeps this route
 * dynamic, which is how cacheComponents expects it to be said.
 */
export async function GET(req: Request) {
  void req.headers;
  return Response.json({ status: "ok" }, { headers: { "cache-control": "no-store" } });
}
