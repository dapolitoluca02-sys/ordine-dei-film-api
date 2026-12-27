export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const token = env.TMDB_TOKEN;
    if (!token) {
      return Response.json({ error: "Missing TMDB_TOKEN secret" }, { status: 500, headers: corsHeaders });
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json;charset=utf-8",
    };

    try {
      if (url.pathname === "/api/search") {
        const q = (url.searchParams.get("q") || "").trim();
        if (!q) return Response.json({ results: [] }, { headers: corsHeaders });

        const res = await fetch(
          `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(q)}&language=it-IT&include_adult=false`,
          { headers }
        );
        const data = await res.json();
        return Response.json(data, { headers: corsHeaders });
      }

      const creditsMatch = url.pathname.match(/^\/api\/person\/(\d+)\/credits$/);
      if (creditsMatch) {
        const personId = creditsMatch[1];
        const res = await fetch(
          `https://api.themoviedb.org/3/person/${personId}/combined_credits?language=it-IT`,
          { headers }
        );
        const data = await res.json();
        return Response.json(data, { headers: corsHeaders });
      }

      return Response.json({ error: "Not found" }, { status: 404, headers: corsHeaders });
    } catch (err) {
      return Response.json({ error: "Upstream error" }, { status: 502, headers: corsHeaders });
    }
  },
};
