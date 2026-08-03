import { z } from "zod";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { getServerSupabase } from "@/lib/supabase/server";

const historySchema = z.object({
  trackId: z.string().trim().min(1).max(160),
  progressSeconds: z.number().int().nonnegative().max(86_400).default(0),
});

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json({ error: "Expected a JSON request." }, { status: 415 });
  }

  const rate = await checkRateLimit(request, "history-write", {
    requests: 60,
    window: "1 m",
  });
  if (!rate.allowed) return rateLimitResponse(rate.headers);

  const supabase = await getServerSupabase();
  if (!supabase) return new Response(null, { status: 204 });

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return new Response(null, { status: 204 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = historySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid listening event." }, { status: 400 });
  }

  const { error } = await supabase.from("listening_history").insert({
    user_id: authData.user.id,
    provider: "moodzone",
    provider_track_id: parsed.data.trackId,
    progress_seconds: parsed.data.progressSeconds,
  });

  if (error) {
    console.error("Listening history write failed", error.message);
    return Response.json({ error: "Unable to save listening history." }, { status: 500 });
  }

  return new Response(null, { status: 204, headers: rate.headers });
}
