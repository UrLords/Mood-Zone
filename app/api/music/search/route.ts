import { z } from "zod";
import { searchTracks } from "@/lib/music/audius";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const querySchema = z.string().trim().min(2).max(80);

export async function GET(request: Request) {
  const rate = await checkRateLimit(request, "music-search", {
    requests: 40,
    window: "1 m",
  });
  if (!rate.allowed) return rateLimitResponse(rate.headers);

  const url = new URL(request.url);
  const parsed = querySchema.safeParse(url.searchParams.get("query"));
  if (!parsed.success) {
    return Response.json(
      { error: "Enter at least two characters to search." },
      { status: 400, headers: rate.headers },
    );
  }

  try {
    const tracks = await searchTracks(parsed.data);
    return Response.json(
      { tracks, source: "audius", query: parsed.data },
      {
        headers: {
          ...rate.headers,
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
        },
      },
    );
  } catch (error) {
    console.error("Audius search request failed", error);
    return Response.json(
      {
        tracks: [],
        source: "fallback",
        warning: "Live search is temporarily unavailable.",
      },
      { status: 502, headers: rate.headers },
    );
  }
}
