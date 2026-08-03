export type MoodCategory = "Calm" | "Focus" | "Energy" | "Dreamy";

export type MusicTrack = {
  id: string;
  provider: "audius" | "demo";
  providerTrackId: string;
  title: string;
  artist: string;
  duration: string;
  durationSeconds: number;
  mood: MoodCategory;
  genre: string;
  image: string;
  audio: string;
  listeners: string;
};
