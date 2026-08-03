import { getAudiusStreamUrl } from "@/lib/music/audius";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const validTrackId = /^[a-zA-Z0-9_-]{1,80}$/;

export async function GET(
  request: Request,
  context: { params: Promise<{ trackId: string }> },
) {
  const rate = await checkRateLimit(request, "music-stream", {
    requests: 120,
    window: "1 m",
  });
  if (!rate.allowed) return rateLimitResponse(rate.headers);

  const { trackId } = await context.params;
  if (!validTrackId.test(trackId)) {
    return Response.json({ error: "Invalid track." }, { status: 400 });
  }

  return Response.redirect(getAudiusStreamUrl(trackId), 307);
}
