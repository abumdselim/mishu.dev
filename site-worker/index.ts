/* ==================================================================
   MISHU-SITE WORKER EXTENSION — serves the live content API alongside
   the static site assets. The bot writes every Telegram edit into the
   shared KV namespace ("BOT_KV"); this endpoint returns it to the
   site's client-side overlay within seconds of an edit. GitHub and
   rebuilds are NOT involved in this path.

   Static assets keep working exactly as before: wrangler serves the
   matching asset first (run_worker_first is limited to /api/*), and
   everything else falls through to ASSETS (404 page handled by the
   assets config).
   ================================================================== */

export type SiteEnv = {
  LIVE_KV: KVNamespace;
  ASSETS: Fetcher;
};

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request: Request, env: SiteEnv): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    if (url.pathname === "/api/live-content") {
      const [portfolio, posts, meta] = await Promise.all([
        env.LIVE_KV.get("live:portfolio", "json"),
        env.LIVE_KV.get("live:posts", "json"),
        env.LIVE_KV.get("live:meta", "json"),
      ]);
      return new Response(
        JSON.stringify({
          portfolio: portfolio ?? null,
          posts: posts ?? null,
          meta: meta ?? {},
          servedAt: new Date().toISOString(),
        }),
        {
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store, must-revalidate",
            ...CORS,
          },
        }
      );
    }

    // Everything else: static assets (including the 404 page).
    return env.ASSETS.fetch(request);
  },
};
