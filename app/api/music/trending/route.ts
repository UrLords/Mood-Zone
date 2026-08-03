import { getTrendingTracks } from "@/lib/music/audius";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const rate = await checkRateLimit(request, "music-trending", {
    requests: 60,
    window: "1 m",
  });
  if (!rate.allowed) return rateLimitResponse(rate.headers);

  try {
    const tracks = await getTrendingTracks();
    return Response.json(
      { tracks, source: "audius" },
      {
        headers: {
          ...rate.headers,
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
        },
      },
    );
  } catch (error) {
    console.error("Audius trending request failed", error);
    return Response.json(
      {
        tracks: [],
        source: "fallback",
        warning: "Live discovery is temporarily unavailable.",
      },
      { status: 502, headers: rate.headers },
    );
  }
}
