import type { MoodCategory, MusicTrack } from "@/lib/music/types";

const AUDIUS_API_BASE = "https://api.audius.co/v1";

type AudiusArtwork = {
  "150x150"?: string;
  "480x480"?: string;
  "1000x1000"?: string;
};

type AudiusTrack = {
  id?: string;
  title?: string;
  duration?: number;
  mood?: string | null;
  genre?: string | null;
  play_count?: number | null;
  artwork?: AudiusArtwork | null;
  user?: {
    name?: string | null;
  } | null;
};

type AudiusResponse = {
  data?: AudiusTrack[];
};

function formatDuration(totalSeconds: number) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function formatPlays(playCount: number) {
  return `${new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(playCount)} plays`;
}

function classifyMood(mood = "", genre = ""): MoodCategory {
  const value = `${mood} ${genre}`.toLowerCase();
  if (/(aggressive|angry|energ|upbeat|trap|dubstep|drum|metal|punk|dance|house)/.test(value)) {
    return "Energy";
  }
  if (/(calm|peace|relax|ambient|acoustic|classical|lo-fi|downtempo|folk)/.test(value)) {
    return "Calm";
  }
  if (/(dream|romantic|sentimental|electronic|experimental|world|soul)/.test(value)) {
    return "Dreamy";
  }
  return "Focus";
}

function mapTrack(track: AudiusTrack): MusicTrack | null {
  const providerTrackId = track.id?.trim();
  const title = track.title?.trim();
  if (!providerTrackId || !title) return null;

  const durationSeconds = Number.isFinite(track.duration) ? Math.max(0, Number(track.duration)) : 0;
  const genre = track.genre?.trim() || "Independent";

  return {
    id: `audius:${providerTrackId}`,
    provider: "audius",
    providerTrackId,
    title,
    artist: track.user?.name?.trim() || "Audius creator",
    duration: formatDuration(durationSeconds),
    durationSeconds,
    mood: classifyMood(track.mood || "", genre),
    genre,
    image:
      track.artwork?.["480x480"] ||
      track.artwork?.["1000x1000"] ||
      track.artwork?.["150x150"] ||
      "/assets/hero-stars.jpg",
    audio: `/api/music/tracks/${encodeURIComponent(providerTrackId)}/stream`,
    listeners: formatPlays(Math.max(0, Number(track.play_count) || 0)),
  };
}

async function fetchAudius(
  pathname: string,
  parameters: Record<string, string>,
  revalidate: number,
) {
  const url = new URL(`${AUDIUS_API_BASE}${pathname}`);
  for (const [key, value] of Object.entries(parameters)) {
    if (value) url.searchParams.set(key, value);
  }

  const bearerToken = process.env.AUDIUS_BEARER_TOKEN?.trim();
  const response = await fetch(url, {
    headers: bearerToken ? { Authorization: `Bearer ${bearerToken}` } : undefined,
    signal: AbortSignal.timeout(7_000),
    next: { revalidate },
  });

  if (!response.ok) {
    throw new Error(`Audius responded with ${response.status}`);
  }

  const body = (await response.json()) as AudiusResponse;
  return (body.data ?? []).map(mapTrack).filter((track): track is MusicTrack => track !== null);
}

export function getTrendingTracks(limit = 12) {
  return fetchAudius(
    "/tracks/trending",
    { limit: String(Math.min(Math.max(limit, 1), 25)) },
    300,
  );
}

export function searchTracks(query: string, limit = 25) {
  return fetchAudius(
    "/tracks/search",
    {
      query,
      limit: String(Math.min(Math.max(limit, 1), 25)),
    },
    120,
  );
}

export function getAudiusStreamUrl(providerTrackId: string) {
  return `${AUDIUS_API_BASE}/tracks/${encodeURIComponent(providerTrackId)}/stream`;
}
