"use client";

/* eslint-disable @next/next/no-img-element */

import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Disc3,
  Heart,
  LibraryBig,
  LoaderCircle,
  LogOut,
  Menu,
  Moon,
  Pause,
  Play,
  Radio,
  Search,
  Send,
  SkipBack,
  SkipForward,
  Sun,
  UsersRound,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { MusicTrack } from "@/lib/music/types";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";

type ActiveDialog = "profile" | "playlist" | "contact" | null;

const moodOptions = ["All moods", "Calm", "Focus", "Energy", "Dreamy"] as const;
const accountsEnabled = isSupabaseConfigured();

const demoTracks: MusicTrack[] = [
  {
    id: "demo:1",
    provider: "demo",
    providerTrackId: "1",
    title: "GOZA",
    artist: "Unknown T",
    duration: "3:41",
    durationSeconds: 221,
    mood: "Energy",
    genre: "Hip-Hop/Rap",
    image: "/assets/card-goza.jpg",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    listeners: "840K listeners",
  },
  {
    id: "demo:2",
    provider: "demo",
    providerTrackId: "2",
    title: "Catalyst",
    artist: "Weird Genius",
    duration: "3:16",
    durationSeconds: 196,
    mood: "Dreamy",
    genre: "Electronic",
    image: "/assets/card-catalyst.jpg",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    listeners: "3.2M listeners",
  },
  {
    id: "demo:3",
    provider: "demo",
    providerTrackId: "3",
    title: "Let’s Ride",
    artist: "Khantrast",
    duration: "2:01",
    durationSeconds: 121,
    mood: "Energy",
    genre: "Hip-Hop/Rap",
    image: "/assets/card-lets-ride.jpg",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    listeners: "27M listeners",
  },
  {
    id: "demo:4",
    provider: "demo",
    providerTrackId: "4",
    title: "DNA",
    artist: "Kendrick Lamar",
    duration: "3:05",
    durationSeconds: 185,
    mood: "Focus",
    genre: "Hip-Hop/Rap",
    image: "/assets/card-dna.jpg",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    listeners: "1.2B listeners",
  },
  {
    id: "demo:5",
    provider: "demo",
    providerTrackId: "5",
    title: "Freak Show",
    artist: "Lockdown",
    duration: "2:14",
    durationSeconds: 134,
    mood: "Calm",
    genre: "Alternative",
    image: "/assets/card-freak.jpg",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    listeners: "11M listeners",
  },
];

const orbitAlbums = [
  { image: "/assets/hero-stars.jpg", label: "stars burn out", trackId: "demo:1" },
  { image: "/assets/hero-ineffable.jpg", label: "Ineffable", trackId: "demo:2" },
  { image: "/assets/hero-blue.jpg", label: "blue", trackId: "demo:3" },
  { image: "/assets/hero-catalyst.jpg", label: "Catalyst", trackId: "demo:2" },
  { image: "/assets/hero-freak.jpg", label: "Freak Show", trackId: "demo:5" },
  { image: "/assets/hero-light.jpg", label: "The Light She Brings", trackId: "demo:4" },
];

const communityMembers = [
  { handle: "@lexa_vibe", detail: "Dream pop curator", initials: "LV", color: "#dfe9ff" },
  { handle: "@midnightwaves", detail: "8 new playlists", initials: "MW", color: "#ffe1bd" },
  { handle: "@after_hours", detail: "Listening now", initials: "AH", color: "#f4dbec" },
];

function formatTime(value: number) {
  if (!Number.isFinite(value)) return "0:00";
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function handleArtworkError(event: React.SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied) return;
  image.dataset.fallbackApplied = "true";
  image.src = "/assets/hero-stars.jpg";
}

type AccountState = {
  user: { id: string; email: string };
  profileName: string;
  likedTrackIds: string[];
  likedTracks: MusicTrack[];
  playlist: {
    name: string;
    trackIds: string[];
    tracks: MusicTrack[];
  };
};

function isMusicTrack(value: unknown): value is MusicTrack {
  if (!value || typeof value !== "object") return false;
  const track = value as Partial<MusicTrack>;
  return (
    typeof track.id === "string" &&
    (track.provider === "audius" || track.provider === "demo") &&
    typeof track.providerTrackId === "string" &&
    typeof track.title === "string" &&
    typeof track.artist === "string" &&
    typeof track.audio === "string" &&
    typeof track.image === "string"
  );
}

function mergeTracks(...groups: MusicTrack[][]) {
  const merged = new Map<string, MusicTrack>();
  for (const group of groups) {
    for (const track of group) merged.set(track.id, track);
  }
  return [...merged.values()];
}

export default function Home() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const moodButtonRef = useRef<HTMLButtonElement>(null);
  const [currentId, setCurrentId] = useState("demo:2");
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.72);
  const [liked, setLiked] = useState<string[]>(["demo:2"]);
  const [query, setQuery] = useState("");
  const [mood, setMood] = useState("All moods");
  const [moodMenuOpen, setMoodMenuOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);
  const [profileName, setProfileName] = useState("");
  const [profileDraft, setProfileDraft] = useState("");
  const [playlistName, setPlaylistName] = useState("My Mood Mix");
  const [playlistNameDraft, setPlaylistNameDraft] = useState("My Mood Mix");
  const [playlistTrackIds, setPlaylistTrackIds] = useState<string[]>([
    "demo:2",
    "demo:3",
    "demo:4",
    "demo:5",
  ]);
  const [playlistDraft, setPlaylistDraft] = useState<string[]>([
    "demo:2",
    "demo:3",
    "demo:4",
    "demo:5",
  ]);
  const [libraryTracks, setLibraryTracks] = useState<MusicTrack[]>(demoTracks);
  const [displayTrackIds, setDisplayTrackIds] = useState<string[]>(demoTracks.map((track) => track.id));
  const [trendingTrackIds, setTrendingTrackIds] = useState<string[]>([]);
  const [searchPending, setSearchPending] = useState(false);
  const [searchViewActive, setSearchViewActive] = useState(false);
  const [catalogMessage, setCatalogMessage] = useState("Curated MoodZone demos");
  const [accountUserId, setAccountUserId] = useState("");
  const [accountEmail, setAccountEmail] = useState("");
  const [cloudHydrated, setCloudHydrated] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<"idle" | "syncing" | "synced" | "error">("idle");
  const [genre, setGenre] = useState("All");
  const [showAllPopular, setShowAllPopular] = useState(false);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "", company: "" });
  const [contactPending, setContactPending] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterPending, setNewsletterPending] = useState(false);
  const [notice, setNotice] = useState("");

  const tracks = useMemo(() => mergeTracks(libraryTracks, demoTracks), [libraryTracks]);
  const tracksById = useMemo(
    () => new Map(tracks.map((track) => [track.id, track])),
    [tracks],
  );
  const displayedTracks = useMemo(
    () => displayTrackIds.map((id) => tracksById.get(id)).filter((track): track is MusicTrack => Boolean(track)),
    [displayTrackIds, tracksById],
  );
  const currentIndex = tracks.findIndex((track) => track.id === currentId);
  const currentTrack = tracks[currentIndex] ?? demoTracks[0];

  const visibleTracks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return displayedTracks.filter((track) => {
      const matchesQuery =
        searchViewActive ||
        !normalized ||
        `${track.title} ${track.artist} ${track.mood} ${track.genre}`.toLowerCase().includes(normalized);
      const matchesMood = mood === "All moods" || track.mood === mood;
      return matchesQuery && matchesMood;
    });
  }, [displayedTracks, mood, query, searchViewActive]);

  const playlistTracks = playlistTrackIds
    .map((id) => tracksById.get(id))
    .filter((track): track is MusicTrack => Boolean(track));
  const trendingTracks = trendingTrackIds
    .map((id) => tracksById.get(id))
    .filter((track): track is MusicTrack => Boolean(track));
  const chartTracks = trendingTracks.length ? trendingTracks : demoTracks;
  const hasLiveChart = trendingTracks.some((track) => track.provider === "audius");
  const viralTracks = chartTracks.slice(0, 3);
  const availableGenres = [
    "All",
    ...Array.from(new Set(chartTracks.map((track) => track.genre).filter(Boolean))).slice(0, 5),
  ];
  const activeGenre = availableGenres.includes(genre) ? genre : "All";
  const filteredPopular = chartTracks.filter(
    (track) => activeGenre === "All" || track.genre === activeGenre,
  );
  const visiblePopular = showAllPopular ? filteredPopular : filteredPopular.slice(0, 6);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const storedTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      setTheme(storedTheme);

      try {
        const storedLikes = JSON.parse(localStorage.getItem("moodzone:likes") ?? "null");
        const storedPlaylist = JSON.parse(localStorage.getItem("moodzone:playlist") ?? "null");
        const storedProfile = localStorage.getItem("moodzone:profile-name");
        const storedTracks = JSON.parse(localStorage.getItem("moodzone:track-cache") ?? "null");

        if (Array.isArray(storedTracks)) {
          const validTracks = storedTracks.filter(isMusicTrack);
          setLibraryTracks((current) => mergeTracks(validTracks, current));
        }
        if (Array.isArray(storedLikes)) {
          setLiked(storedLikes.filter((id): id is string => typeof id === "string"));
        }
        if (storedPlaylist?.name && Array.isArray(storedPlaylist.trackIds)) {
          const validIds = storedPlaylist.trackIds.filter((id: unknown) =>
            typeof id === "string",
          );
          if (validIds.length) {
            setPlaylistName(storedPlaylist.name);
            setPlaylistNameDraft(storedPlaylist.name);
            setPlaylistTrackIds(validIds);
            setPlaylistDraft(validIds);
          }
        }
        if (storedProfile) {
          setProfileName(storedProfile);
          setProfileDraft(storedProfile);
        }
      } catch {
        localStorage.removeItem("moodzone:likes");
        localStorage.removeItem("moodzone:playlist");
      }

      setPreferencesReady(true);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!preferencesReady) return;
    localStorage.setItem("moodzone:likes", JSON.stringify(liked));
    localStorage.setItem(
      "moodzone:playlist",
      JSON.stringify({ name: playlistName, trackIds: playlistTrackIds }),
    );
    localStorage.setItem(
      "moodzone:track-cache",
      JSON.stringify(tracks.filter((track) => track.provider === "audius").slice(0, 75)),
    );
    if (profileName) localStorage.setItem("moodzone:profile-name", profileName);
    else localStorage.removeItem("moodzone:profile-name");
  }, [liked, playlistName, playlistTrackIds, preferencesReady, profileName, tracks]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const loadTrending = async () => {
      try {
        const response = await fetch("/api/music/trending", {
          signal: controller.signal,
        });
        const result = (await response.json()) as {
          tracks?: MusicTrack[];
          warning?: string;
        };
        if (cancelled || !response.ok || !Array.isArray(result.tracks)) return;

        const validTracks = result.tracks.filter(isMusicTrack);
        if (!validTracks.length) return;
        setLibraryTracks((current) => mergeTracks(validTracks, current));
        setTrendingTrackIds(validTracks.map((track) => track.id));
        setDisplayTrackIds(validTracks.map((track) => track.id));
        setCatalogMessage("Trending now on Audius");
      } catch {
        if (controller.signal.aborted) return;
        // The curated demo catalog remains available offline.
      }
    };

    void loadTrending();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (!preferencesReady) return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    let cancelled = false;
    const controller = new AbortController();

    const loadAccount = async () => {
      const { data } = await supabase.auth.getUser();
      if (cancelled || !data.user) return;

      setAccountUserId(data.user.id);
      setAccountEmail(data.user.email ?? "");

      try {
        const response = await fetch("/api/account/state", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const state = (await response.json()) as AccountState;
        if (cancelled) return;

        const snapshots = [
          ...(Array.isArray(state.likedTracks) ? state.likedTracks : []),
          ...(Array.isArray(state.playlist?.tracks) ? state.playlist.tracks : []),
        ].filter(isMusicTrack);
        if (snapshots.length) {
          setLibraryTracks((current) => mergeTracks(snapshots, current));
        }

        const hasCloudLibrary =
          Boolean(state.profileName) ||
          state.likedTrackIds.length > 0 ||
          state.playlist.trackIds.length > 0;
        if (hasCloudLibrary) {
          setProfileName(state.profileName);
          setProfileDraft(state.profileName);
          setLiked(state.likedTrackIds);
          setPlaylistName(state.playlist.name || "My Mood Mix");
          setPlaylistNameDraft(state.playlist.name || "My Mood Mix");
          setPlaylistTrackIds(state.playlist.trackIds);
          setPlaylistDraft(state.playlist.trackIds);
        }
        setCloudHydrated(true);
        setCloudSyncStatus("synced");
      } catch {
        if (controller.signal.aborted) return;
        setCloudSyncStatus("error");
      }
    };

    void loadAccount();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [preferencesReady]);

  useEffect(() => {
    if (!accountUserId || !cloudHydrated) return;
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      const likedTracks = liked
        .map((id) => tracksById.get(id))
        .filter((track): track is MusicTrack => Boolean(track));
      const selectedTracks = playlistTrackIds
        .map((id) => tracksById.get(id))
        .filter((track): track is MusicTrack => Boolean(track));

      setCloudSyncStatus("syncing");
      try {
        const response = await fetch("/api/account/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            profileName,
            likedTracks,
            playlist: {
              name: playlistName,
              tracks: selectedTracks,
            },
          }),
        });
        if (!response.ok) throw new Error("Sync failed");
        setCloudSyncStatus("synced");
      } catch {
        if (controller.signal.aborted) return;
        setCloudSyncStatus("error");
      }
    }, 850);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [
    accountUserId,
    cloudHydrated,
    liked,
    playlistName,
    playlistTrackIds,
    profileName,
    tracksById,
  ]);

  useEffect(() => {
    if (!activeDialog) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveDialog(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeDialog]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 4200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      void audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [currentId, isPlaying]);

  const recordHistory = (id: string) => {
    if (!accountUserId) return;
    void fetch("/api/account/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId: id, progressSeconds: 0 }),
    });
  };

  const playTrack = (id: string) => {
    setHasPlayed(true);
    if (id === currentId) {
      setIsPlaying((playing) => {
        if (!playing) recordHistory(id);
        return !playing;
      });
      return;
    }
    setCurrentId(id);
    setCurrentTime(0);
    setIsPlaying(true);
    recordHistory(id);
  };

  const moveTrack = (direction: 1 | -1) => {
    const next = (currentIndex + direction + tracks.length) % tracks.length;
    setHasPlayed(true);
    setCurrentId(tracks[next].id);
    setCurrentTime(0);
    setIsPlaying(true);
    recordHistory(tracks[next].id);
  };

  const toggleLike = (id: string) => {
    setLiked((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id],
    );
  };

  const submitSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    document.querySelector("#music")?.scrollIntoView({ behavior: "smooth" });
    const cleanQuery = query.trim();
    if (cleanQuery.length === 1) {
      setNotice("Enter at least two characters to search.");
      return;
    }

    setSearchViewActive(Boolean(cleanQuery));
    setSearchPending(true);
    try {
      const endpoint = cleanQuery
        ? `/api/music/search?query=${encodeURIComponent(cleanQuery)}`
        : "/api/music/trending";
      const response = await fetch(endpoint);
      const result = (await response.json()) as {
        tracks?: MusicTrack[];
        error?: string;
        warning?: string;
      };
      if (!response.ok) {
        throw new Error(result.error || result.warning || "Live music search is unavailable.");
      }

      const results = (result.tracks ?? []).filter(isMusicTrack);
      setLibraryTracks((current) => mergeTracks(results, current));
      setDisplayTrackIds(results.map((track) => track.id));
      if (!cleanQuery) {
        setTrendingTrackIds(results.map((track) => track.id));
      }
      setCatalogMessage(cleanQuery ? `Audius results for “${cleanQuery}”` : "Trending now on Audius");
      if (!results.length) setNotice("No live tracks matched that search.");
    } catch (error) {
      const localMatches = tracks.filter((track) =>
        `${track.title} ${track.artist} ${track.genre}`
          .toLowerCase()
          .includes(cleanQuery.toLowerCase()),
      );
      setDisplayTrackIds(localMatches.map((track) => track.id));
      if (cleanQuery) {
        setCatalogMessage(
          localMatches.length ? `Saved matches for “${cleanQuery}”` : `No matches for “${cleanQuery}”`,
        );
      }
      setNotice(error instanceof Error ? error.message : "Live music search is unavailable.");
    } finally {
      setSearchPending(false);
    }
  };

  const chooseMood = (nextMood: (typeof moodOptions)[number]) => {
    setMood(nextMood);
    setMoodMenuOpen(false);
    moodButtonRef.current?.focus();
  };

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("moodzone:theme", nextTheme);
  };

  const openProfile = () => {
    if (getBrowserSupabase() && !accountUserId) {
      window.location.assign("/sign-in");
      return;
    }
    setProfileDraft(profileName);
    setActiveDialog("profile");
  };

  const openPlaylist = () => {
    setPlaylistNameDraft(playlistName);
    setPlaylistDraft(playlistTrackIds);
    setActiveDialog("playlist");
  };

  const saveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = profileDraft.trim().slice(0, 40);
    setProfileName(cleanName);
    if (cleanName) localStorage.setItem("moodzone:profile-name", cleanName);
    else localStorage.removeItem("moodzone:profile-name");
    setActiveDialog(null);
    setNotice(
      cleanName
        ? `Welcome back, ${cleanName}. ${accountUserId ? "Your profile will sync." : ""}`.trim()
        : accountUserId
          ? "Your display name was cleared."
          : "Your local profile was reset.",
    );
  };

  const savePlaylist = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!playlistDraft.length) {
      setNotice("Choose at least one song for your playlist.");
      return;
    }
    setPlaylistName(playlistNameDraft.trim().slice(0, 45) || "My Mood Mix");
    setPlaylistTrackIds(playlistDraft);
    setActiveDialog(null);
    setNotice(accountUserId ? "Playlist saved and queued for sync." : "Playlist saved on this device.");
  };

  const signOut = async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    await supabase.auth.signOut();
    setAccountUserId("");
    setAccountEmail("");
    setCloudHydrated(false);
    setCloudSyncStatus("idle");
    setActiveDialog(null);
    setNotice("Signed out. Your local music stays on this device.");
  };

  const submitContact = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setContactPending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to send your message.");
      setContactForm({ name: "", email: "", message: "", company: "" });
      setActiveDialog(null);
      setNotice(result.message || "Message sent. Thank you.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to send your message.");
    } finally {
      setContactPending(false);
    }
  };

  const submitNewsletter = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNewsletterPending(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to subscribe right now.");
      setNewsletterEmail("");
      setNotice(result.message || "You’re on the list.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to subscribe right now.");
    } finally {
      setNewsletterPending(false);
    }
  };

  return (
    <main id="top">
      <audio
        ref={audioRef}
        src={currentTrack.audio}
        preload="metadata"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={() => moveTrack(1)}
        onError={() => {
          setIsPlaying(false);
          setNotice("This track could not be streamed. Try another song.");
        }}
      />

      <header className="site-header">
        <a className="brand" href="#top" aria-label="MoodZone home">
          <img src="/assets/brand-mark.svg" alt="" />
          <span>MoodZone</span>
        </a>

        <nav className={mobileMenu ? "main-nav open" : "main-nav"} aria-label="Primary navigation">
          <a href="#music" onClick={() => setMobileMenu(false)}>Music</a>
          <a href="#playlist" onClick={() => setMobileMenu(false)}>Playlist</a>
          <a href="#discover" onClick={() => setMobileMenu(false)}>Discover</a>
          <a href="#community" onClick={() => setMobileMenu(false)}>Community</a>
        </nav>

        <div className="header-actions">
          <label className="theme-switch" title={`Use ${theme === "light" ? "dark" : "light"} mode`}>
            <span className="sr-only">Use {theme === "light" ? "dark" : "light"} mode</span>
            <input type="checkbox" checked={theme === "dark"} onChange={toggleTheme} />
            <span className="theme-switch-track" aria-hidden="true">
              <Sun className="theme-sun" size={14} />
              <Moon className="theme-moon" size={14} />
              <span className="theme-switch-thumb" />
            </span>
          </label>
          <button className="button button-outline contact-button" type="button" onClick={() => setActiveDialog("contact")}>Contact</button>
          <button className="button button-primary" type="button" onClick={openProfile}>
            {profileName || (accountUserId || !accountsEnabled ? "Your space" : "Sign in")}
          </button>
          <button
            className="menu-button"
            type="button"
            aria-label={mobileMenu ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileMenu}
            onClick={() => setMobileMenu((open) => !open)}
          >
            {mobileMenu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <section className="figma-hero" aria-labelledby="hero-title">
        <div className="orbit-system" aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
        </div>

        <div className="hero-copy">
          <div className="hero-title-wrap">
            <h1 id="hero-title">Find Your<br /><span>Perfect Vibe</span></h1>
            <img className="title-mark title-mark-left" src="/assets/title-mark-left.svg" alt="" />
            <img className="title-mark title-mark-right" src="/assets/title-mark-right.svg" alt="" />
          </div>
          <p>Discover, feel, and listen to music that fits the moment.</p>

          <form className="hero-search" role="search" onSubmit={submitSearch}>
            <label>
              <span className="sr-only">Search music, albums, and creators</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Music, albums and creators"
              />
            </label>
            <div
              className={moodMenuOpen ? "mood-select open" : "mood-select"}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setMoodMenuOpen(false);
                }
              }}
            >
              <button
                ref={moodButtonRef}
                className="mood-trigger"
                type="button"
                role="combobox"
                aria-label="Filter by mood"
                aria-controls="mood-options"
                aria-expanded={moodMenuOpen}
                aria-haspopup="listbox"
                onClick={() => setMoodMenuOpen((open) => !open)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setMoodMenuOpen(true);
                  }
                  if (event.key === "Escape") setMoodMenuOpen(false);
                }}
              >
                <span>{mood}</span>
                <ChevronDown size={16} />
              </button>
              {moodMenuOpen && (
                <div className="mood-menu" id="mood-options" role="listbox" aria-label="Mood options">
                  {moodOptions.map((option, index) => (
                    <button
                      className={mood === option ? "mood-option selected" : "mood-option"}
                      type="button"
                      role="option"
                      aria-selected={mood === option}
                      key={option}
                      onClick={() => chooseMood(option)}
                      style={{ "--option-index": index } as CSSProperties}
                    >
                      <span>{option}</span>
                      {mood === option && <Check size={15} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" aria-label="Search" disabled={searchPending}>
              {searchPending ? <LoaderCircle className="search-spinner" size={20} /> : <Search size={21} />}
            </button>
          </form>

          <div className="mood-prompt">
            <span>Music that moves with you</span>
            <strong><Disc3 size={22} /> Pick a mood. Press play.</strong>
          </div>
        </div>

        <div className="orbiting-albums" aria-label="Orbiting music selection">
          {orbitAlbums.map((album, index) => (
            <button
              className={`hero-album hero-album-${index + 1}`}
              key={album.label}
              type="button"
              onClick={() => playTrack(album.trackId)}
              aria-label={`Play ${album.label}`}
            >
              <span className="album-glow" />
              <img src={album.image} alt="" />
              <small>{album.label}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="recent-section" id="music" aria-labelledby="recent-title">
        <div className="section-title centered-title">
          <span>{catalogMessage}</span>
          <h2 id="recent-title">{searchViewActive ? "Your search results" : "Music for your moment"}</h2>
          {searchViewActive && (
            <p className="search-results-summary">
              {visibleTracks.length} {visibleTracks.length === 1 ? "track" : "tracks"} found
              {mood !== "All moods" ? ` for the ${mood.toLowerCase()} mood` : ""}
            </p>
          )}
        </div>

        <div className={searchViewActive ? "carousel-shell search-view" : "carousel-shell"}>
          {!searchViewActive && (
            <button className="carousel-arrow previous" type="button" aria-label="Previous tracks" onClick={() => carouselRef.current?.scrollBy({ left: -420, behavior: "smooth" })}>
              <ChevronLeft size={22} />
            </button>
          )}
          <div className={searchViewActive ? "track-carousel search-results-grid" : "track-carousel"} ref={carouselRef}>
            {visibleTracks.map((track) => (
              <article className="music-card" key={track.id}>
                <button className="artwork-button" type="button" onClick={() => playTrack(track.id)} aria-label={`${currentId === track.id && isPlaying ? "Pause" : "Play"} ${track.title}`}>
                  <span className="artwork-shadow"><img src={track.image} alt="" onError={handleArtworkError} /></span>
                  <img src={track.image} alt={`${track.title} cover`} onError={handleArtworkError} />
                  <span className="artwork-play">
                    {currentId === track.id && isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
                  </span>
                </button>
                <div className="card-heading">
                  <div><h3>{track.title}</h3><p>{track.artist}</p></div>
                  <button className="play-label" type="button" onClick={() => playTrack(track.id)}>{currentId === track.id && isPlaying ? "PAUSE" : "PLAY"}</button>
                </div>
                <div className="card-time"><Clock3 size={14} /><span>{track.duration}</span></div>
                <div className="card-listeners"><span>{track.listeners}</span><button type="button" onClick={() => toggleLike(track.id)} aria-label={`${liked.includes(track.id) ? "Unlike" : "Like"} ${track.title}`}><Heart size={16} fill={liked.includes(track.id) ? "currentColor" : "none"} /></button></div>
              </article>
            ))}
            {!visibleTracks.length && (
              <div className="no-results"><Search size={25} /><h3>No matching music</h3><p>Try a different title, creator, or mood.</p><button type="button" onClick={() => { setQuery(""); setMood("All moods"); setSearchViewActive(false); setDisplayTrackIds(trendingTrackIds.length ? trendingTrackIds : demoTracks.map((track) => track.id)); setCatalogMessage(trendingTrackIds.length ? "Trending now on Audius" : "Curated MoodZone demos"); }}>Clear search</button></div>
            )}
          </div>
          {!searchViewActive && (
            <button className="carousel-arrow next" type="button" aria-label="Next tracks" onClick={() => carouselRef.current?.scrollBy({ left: 420, behavior: "smooth" })}>
              <ChevronRight size={22} />
            </button>
          )}
        </div>
      </section>

      <section className="story-section" id="story" aria-labelledby="story-title">
        <div className="story-copy">
          <span className="eyebrow">THE PERFECT SOUNDTRACK FOR EVERY MOOD</span>
          <h2 id="story-title">Immerse in<br />the melodies</h2>
          <p>Let each beat echo your feelings and every lyric meet the moment. With MoodZone, whatever you feel can find its soundtrack.</p>
          <div className="story-actions">
            <a className="button button-primary" href="#discover">Get started</a>
            <a className="button button-outline" href="#community">Learn more</a>
          </div>
        </div>
        <div className="story-visual" aria-label="Headphones and electric guitar">
          <span className="story-blob" />
          <img className="headphones" src="/assets/guitar.png" alt="Silver over-ear headphones" />
          <img className="guitar" src="/assets/headphones.png" alt="Black and white electric guitar" />
        </div>
      </section>

      <section className="playlist-showcase" id="playlist" aria-label="Playlist highlights">
        <article className="viral-card">
          <div className="viral-source">
            <span>LIVE CHART</span>
            <span><Radio size={12} /> {hasLiveChart ? "Audius" : "Offline picks"}</span>
          </div>
          <h2>Trending right now</h2>
          <div className="viral-track-list">
            {viralTracks.map((track, index) => (
              <div className={index === 0 ? "viral-track featured" : "viral-track"} key={track.id}>
                <button className="viral-track-art" type="button" onClick={() => playTrack(track.id)} aria-label={`${currentId === track.id && isPlaying ? "Pause" : "Play"} ${track.title}`}>
                  <img src={track.image} alt={`${track.title} cover`} onError={handleArtworkError} />
                  <span>{currentId === track.id && isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}</span>
                </button>
                <div className="viral-track-copy">
                  <strong>{track.title}</strong>
                  <small>{track.artist}</small>
                  <em>{track.listeners}</em>
                </div>
                <button className="viral-track-like" type="button" onClick={() => toggleLike(track.id)} aria-label={`${liked.includes(track.id) ? "Unlike" : "Like"} ${track.title}`}>
                  <Heart size={15} fill={liked.includes(track.id) ? "currentColor" : "none"} />
                </button>
              </div>
            ))}
          </div>
          <a className="show-more-button" href="#discover">Explore the chart</a>
        </article>

        <article className="create-playlist-card">
          <span className="create-kicker">MAKE IT YOURS</span>
          <div className="create-art" aria-hidden="true">
            <span className="hanging-line" />
            <img src="/assets/headphones.png" alt="" />
          </div>
          <div className="create-copy">
            <h2>Get started creating<br />your own playlist.</h2>
            <p>Build a space for every mood, memory, late night, and new beginning.</p>
            <button type="button" onClick={openPlaylist}>Start playlist</button>
          </div>
        </article>

        <article className="my-playlist-card">
          <h2>{playlistName}</h2>
          <div className="mini-track-list">
            {playlistTracks.map((track) => (
              <div className="mini-track" key={track.id}>
                <button type="button" onClick={() => playTrack(track.id)} aria-label={`Play ${track.title}`}>
                  <img src={track.image} alt="" onError={handleArtworkError} />
                  <span>{currentId === track.id && isPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}</span>
                </button>
                <div><strong>{track.title}</strong><small>{track.artist}</small><em><Clock3 size={10} /> {track.duration}</em></div>
                <button className="mini-like" type="button" onClick={() => toggleLike(track.id)} aria-label={`Like ${track.title}`}><Heart size={13} fill={liked.includes(track.id) ? "currentColor" : "none"} /></button>
              </div>
            ))}
          </div>
          <button className="show-more-button" type="button" onClick={openPlaylist}>Edit playlist</button>
        </article>
      </section>

      <section className="popular-section" id="discover" aria-labelledby="popular-title">
        <div className="popular-heading">
          <span>{hasLiveChart ? "LIVE FROM THE AUDIUS CHART" : "CURATED MOODZONE PICKS"}</span>
          <h2 id="popular-title">Trending on MoodZone</h2>
          <div className="genre-tabs" aria-label="Music genres">
            {availableGenres.map((item) => (
              <button
                className={activeGenre === item ? "active" : ""}
                type="button"
                key={item}
                onClick={() => { setGenre(item); setShowAllPopular(false); }}
                aria-pressed={activeGenre === item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="popular-grid" id="popular">
          {visiblePopular.map((track) => (
            <article className="popular-card" key={track.id}>
              <button className="popular-art" type="button" onClick={() => playTrack(track.id)} aria-label={`${currentId === track.id && isPlaying ? "Pause" : "Play"} ${track.title}`}>
                <img src={track.image} alt={`${track.title} cover`} onError={handleArtworkError} />
                <span>{currentId === track.id && isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</span>
              </button>
              <h3>{track.title}</h3>
              <p>{track.artist}</p>
              <div><span><Clock3 size={11} /> {track.duration}</span><button type="button" onClick={() => toggleLike(track.id)} aria-label={`${liked.includes(track.id) ? "Unlike" : "Like"} ${track.title}`}><Heart size={13} fill={liked.includes(track.id) ? "currentColor" : "none"} /></button></div>
            </article>
          ))}
        </div>
        {filteredPopular.length > 6 && (
          <button className="show-more-button popular-more" type="button" onClick={() => setShowAllPopular((value) => !value)}>
            {showAllPopular ? "Show fewer" : "See more songs"}
          </button>
        )}
      </section>

      <section className="stats-section" aria-label="MoodZone experience">
        <div><span><Heart size={22} /></span><strong>4</strong><small>Moods to explore</small></div>
        <div><span><LibraryBig size={22} /></span><strong>{tracks.length}</strong><small>Tracks in this session</small></div>
        <div><span><UsersRound size={22} /></span><strong>∞</strong><small>Playlist possibilities</small></div>
        <div><span><Radio size={22} /></span><strong>24/7</strong><small>Your sound, your pace</small></div>
      </section>

      <section className="contact-community" id="community" aria-labelledby="contact-title">
        <div className="contact-copy">
          <span className="eyebrow">BUILD THE NEXT VIBE</span>
          <h2 id="contact-title">Join the MoodZone community</h2>
          <p>Share a track, recommend a feature, or tell us what your perfect music space should feel like.</p>
          <div><button className="button button-primary" type="button" onClick={() => setActiveDialog("contact")}>Share feedback</button><a className="button button-outline" href="#music">Explore music</a></div>
        </div>
        <div className="community-cloud" aria-label="MoodZone community members">
          {communityMembers.map((member, index) => (
            <div className={`member-chip member-chip-${index + 1}`} key={member.handle}>
              <span style={{ background: member.color }}>{member.initials}</span>
              <div><strong>{member.handle}</strong><small>{member.detail}</small></div>
              <Heart size={13} fill={index === 1 ? "currentColor" : "none"} />
            </div>
          ))}
          <span className="ghost-avatar ghost-avatar-1">MZ</span>
          <span className="ghost-avatar ghost-avatar-2">♪</span>
          <span className="ghost-avatar ghost-avatar-3">V</span>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand-column">
            <a className="brand" href="#top"><img src="/assets/brand-mark.svg" alt="" /><span>MoodZone</span></a>
            <p>Music that meets you where you are.</p>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <a href="#music">Music</a><a href="#playlist">Playlist</a><a href="#discover">Discover</a><a href="#community">Community</a>
            <button className="button button-primary" type="button" onClick={openProfile}>Open your space</button>
          </nav>
          <div className="footer-newsletter">
            <p>Get occasional product notes, new mood collections, and community playlists. No noise, only the good stuff.</p>
            <form onSubmit={submitNewsletter}><label><span className="sr-only">Email address</span><input type="email" placeholder="Email address" value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} required /></label><button type="submit" aria-label="Subscribe" disabled={newsletterPending}>{newsletterPending ? <span className="form-spinner" /> : <Send size={15} />}</button></form>
          </div>
        </div>
        <div className="footer-bottom"><span>© 2026 MoodZone</span><div><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/cookies">Cookies</a></div><span>Live catalog powered by Audius</span></div>
      </footer>

      {activeDialog && (
        <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveDialog(null); }}>
          <section className="app-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
            <button className="dialog-close" type="button" onClick={() => setActiveDialog(null)} aria-label="Close dialog"><X size={20} /></button>

            {activeDialog === "profile" && (
              <form onSubmit={saveProfile}>
                <span className="dialog-kicker">YOUR SPACE</span>
                <h2 id="dialog-title">Make MoodZone yours</h2>
                <p>
                  {accountUserId
                    ? `Signed in as ${accountEmail || "a MoodZone listener"}. Your profile, likes, and playlist sync securely across devices.`
                    : "Choose how we greet you. Guest preferences stay private on this device."}
                </p>
                {accountUserId && (
                  <div className={`sync-status ${cloudSyncStatus}`}>
                    <span />
                    {cloudSyncStatus === "syncing"
                      ? "Syncing changes…"
                      : cloudSyncStatus === "error"
                        ? "Sync paused—your local copy is safe"
                        : "Library synced"}
                  </div>
                )}
                <label className="dialog-field"><span>Display name</span><input value={profileDraft} onChange={(event) => setProfileDraft(event.target.value)} placeholder="Your name" maxLength={40} autoFocus /></label>
                <button className="button button-primary dialog-submit" type="submit">Save profile</button>
                {accountUserId && (
                  <button className="dialog-sign-out" type="button" onClick={signOut}>
                    <LogOut size={15} />
                    Sign out
                  </button>
                )}
              </form>
            )}

            {activeDialog === "playlist" && (
              <form onSubmit={savePlaylist}>
                <span className="dialog-kicker">PLAYLIST BUILDER</span>
                <h2 id="dialog-title">Build your mood mix</h2>
                <p>Name the playlist and choose the tracks you want close at hand.</p>
                <label className="dialog-field"><span>Playlist name</span><input value={playlistNameDraft} onChange={(event) => setPlaylistNameDraft(event.target.value)} maxLength={45} autoFocus /></label>
                <div className="playlist-options">
                  {tracks.slice(0, 30).map((track) => {
                    const selected = playlistDraft.includes(track.id);
                    return (
                      <label className={selected ? "playlist-option selected" : "playlist-option"} key={track.id}>
                        <input type="checkbox" checked={selected} onChange={() => setPlaylistDraft((items) => selected ? items.filter((id) => id !== track.id) : [...items, track.id])} />
                        <img src={track.image} alt="" onError={handleArtworkError} />
                        <span><strong>{track.title}</strong><small>{track.artist} · {track.mood}</small></span>
                        <em>{selected && <Check size={15} />}</em>
                      </label>
                    );
                  })}
                </div>
                <button className="button button-primary dialog-submit" type="submit">Save playlist</button>
              </form>
            )}

            {activeDialog === "contact" && (
              <form onSubmit={submitContact}>
                <span className="dialog-kicker">CONTACT MOODZONE</span>
                <h2 id="dialog-title">Tell us what you’re listening for</h2>
                <p>Questions, collaboration ideas, feature requests, and music recommendations are all welcome.</p>
                <div className="dialog-field-row">
                  <label className="dialog-field"><span>Name</span><input value={contactForm.name} onChange={(event) => setContactForm((form) => ({ ...form, name: event.target.value }))} maxLength={80} required autoFocus /></label>
                  <label className="dialog-field"><span>Email</span><input type="email" value={contactForm.email} onChange={(event) => setContactForm((form) => ({ ...form, email: event.target.value }))} maxLength={160} required /></label>
                </div>
                <label className="dialog-field honeypot" aria-hidden="true"><span>Company</span><input value={contactForm.company} onChange={(event) => setContactForm((form) => ({ ...form, company: event.target.value }))} tabIndex={-1} autoComplete="off" /></label>
                <label className="dialog-field"><span>Message</span><textarea value={contactForm.message} onChange={(event) => setContactForm((form) => ({ ...form, message: event.target.value }))} minLength={10} maxLength={2000} required /></label>
                <button className="button button-primary dialog-submit" type="submit" disabled={contactPending}>{contactPending ? "Sending…" : "Send message"}</button>
              </form>
            )}
          </section>
        </div>
      )}

      {notice && <div className="app-notice" role="status">{notice}</div>}

      <div className={hasPlayed ? "music-dock visible" : "music-dock"} aria-label="Music player">
        <div className="dock-track"><img src={currentTrack.image} alt="" onError={handleArtworkError} /><span><strong>{currentTrack.title}</strong><small>{currentTrack.artist}</small></span></div>
        <div className="dock-center">
          <div className="dock-controls">
            <button type="button" onClick={() => moveTrack(-1)} aria-label="Previous track"><SkipBack size={17} fill="currentColor" /></button>
            <button className="dock-play" type="button" onClick={() => setIsPlaying((playing) => !playing)} aria-label={isPlaying ? "Pause" : "Play"}>{isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</button>
            <button type="button" onClick={() => moveTrack(1)} aria-label="Next track"><SkipForward size={17} fill="currentColor" /></button>
          </div>
          <div className="dock-progress"><span>{formatTime(currentTime)}</span><input type="range" min="0" max={duration || 100} value={Math.min(currentTime, duration || 100)} onChange={(event) => { const next = Number(event.target.value); if (audioRef.current) audioRef.current.currentTime = next; setCurrentTime(next); }} aria-label="Seek through track" aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`} style={{ "--progress": `${duration ? (currentTime / duration) * 100 : 0}%` } as CSSProperties} /><span>{formatTime(duration)}</span></div>
        </div>
        <div className="dock-volume"><button type="button" onClick={() => setVolume((value) => value > 0 ? 0 : 0.72)} aria-label={volume > 0 ? "Mute" : "Unmute"}>{volume > 0 ? <Volume2 size={18} /> : <VolumeX size={18} />}</button><input type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} aria-label="Volume" /></div>
      </div>
    </main>
  );
}
