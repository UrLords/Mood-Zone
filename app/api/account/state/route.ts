import { z } from "zod";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { getServerSupabase } from "@/lib/supabase/server";

const trackSchema = z.object({
  id: z.string().trim().min(1).max(160),
  provider: z.enum(["audius", "demo"]),
  providerTrackId: z.string().trim().min(1).max(160),
  title: z.string().trim().min(1).max(200),
  artist: z.string().trim().min(1).max(200),
  duration: z.string().trim().max(20),
  durationSeconds: z.number().nonnegative().max(86_400),
  mood: z.enum(["Calm", "Focus", "Energy", "Dreamy"]),
  genre: z.string().trim().max(80),
  image: z.string().trim().max(2_000),
  audio: z.string().trim().max(2_000),
  listeners: z.string().trim().max(80),
});

const stateSchema = z.object({
  profileName: z.string().trim().max(40),
  likedTracks: z.array(trackSchema).max(500),
  playlist: z.object({
    name: z.string().trim().min(1).max(45),
    tracks: z.array(trackSchema).max(100),
  }),
});

function configurationResponse() {
  return Response.json(
    { error: "Account sync is not configured yet." },
    { status: 503 },
  );
}

function rejectsCrossSiteRequest(request: Request) {
  return request.headers.get("sec-fetch-site") === "cross-site";
}

export async function GET(request: Request) {
  const rate = await checkRateLimit(request, "account-read", {
    requests: 60,
    window: "1 m",
  });
  if (!rate.allowed) return rateLimitResponse(rate.headers);

  const supabase = await getServerSupabase();
  if (!supabase) return configurationResponse();

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    return Response.json({ error: "Sign in to sync your library." }, { status: 401 });
  }

  const userId = authData.user.id;
  const [profileResult, likesResult, playlistResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("liked_tracks")
      .select("provider_track_id,track_snapshot")
      .eq("user_id", userId)
      .eq("provider", "moodzone")
      .order("created_at", { ascending: true }),
    supabase
      .from("playlists")
      .select("id,name")
      .eq("owner_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const readError = profileResult.error || likesResult.error || playlistResult.error;
  if (readError) {
    console.error("Account state read failed", readError.message);
    return Response.json({ error: "Unable to load your library right now." }, { status: 500 });
  }

  let trackIds: string[] = [];
  let playlistTracks: Record<string, unknown>[] = [];
  if (playlistResult.data?.id) {
    const tracksResult = await supabase
      .from("playlist_tracks")
      .select("provider_track_id,track_snapshot")
      .eq("playlist_id", playlistResult.data.id)
      .eq("provider", "moodzone")
      .order("position", { ascending: true });

    if (tracksResult.error) {
      console.error("Playlist read failed", tracksResult.error.message);
      return Response.json({ error: "Unable to load your playlist right now." }, { status: 500 });
    }
    trackIds = tracksResult.data.map((track) => track.provider_track_id);
    playlistTracks = tracksResult.data
      .map((track) => track.track_snapshot)
      .filter((track): track is Record<string, unknown> => Boolean(track && typeof track === "object"));
  }

  return Response.json(
    {
      user: {
        id: userId,
        email: authData.user.email ?? "",
      },
      profileName: profileResult.data?.display_name ?? "",
      likedTrackIds: likesResult.data.map((track) => track.provider_track_id),
      likedTracks: likesResult.data
        .map((track) => track.track_snapshot)
        .filter((track): track is Record<string, unknown> => Boolean(track && typeof track === "object")),
      playlist: {
        name: playlistResult.data?.name ?? "My Mood Mix",
        trackIds,
        tracks: playlistTracks,
      },
    },
    { headers: rate.headers },
  );
}

export async function PUT(request: Request) {
  if (rejectsCrossSiteRequest(request)) {
    return Response.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json({ error: "Expected a JSON request." }, { status: 415 });
  }

  const rate = await checkRateLimit(request, "account-write", {
    requests: 30,
    window: "1 m",
  });
  if (!rate.allowed) return rateLimitResponse(rate.headers);

  const supabase = await getServerSupabase();
  if (!supabase) return configurationResponse();

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    return Response.json({ error: "Sign in to sync your library." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = stateSchema.safeParse(payload);
  if (!parsed.success) {
    return Response.json({ error: "Your library data is invalid." }, { status: 400 });
  }

  const uniqueLikes = [
    ...new Map(parsed.data.likedTracks.map((track) => [track.id, track])).values(),
  ];
  const uniqueTracks = [
    ...new Map(parsed.data.playlist.tracks.map((track) => [track.id, track])).values(),
  ];
  const { error } = await supabase.rpc("sync_user_library", {
    p_display_name: parsed.data.profileName,
    p_playlist_name: parsed.data.playlist.name,
    p_tracks: uniqueTracks,
    p_liked_tracks: uniqueLikes,
  });

  if (error) {
    console.error("Account state sync failed", error.message);
    return Response.json({ error: "Unable to sync your library right now." }, { status: 500 });
  }

  return Response.json({ message: "Your MoodZone library is synced." }, { headers: rate.headers });
}
