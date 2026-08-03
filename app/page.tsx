"use client";

import {
  Bell,
  ChevronDown,
  Compass,
  Disc3,
  Headphones,
  Heart,
  Home as HomeIcon,
  Library as LibraryIcon,
  ListMusic,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Radio,
  Repeat2,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

type Mood = "All" | "Dreamy" | "Focused" | "Energetic" | "Calm";

type Track = {
  id: number;
  title: string;
  artist: string;
  mood: Exclude<Mood, "All">;
  duration: string;
  audio: string;
  colors: [string, string];
  accent: string;
};

const tracks: Track[] = [
  {
    id: 1,
    title: "Violet Hour",
    artist: "Nova Bloom",
    mood: "Dreamy",
    duration: "6:12",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    colors: ["#514cff", "#b05cff"],
    accent: "VH",
  },
  {
    id: 2,
    title: "Slow Signals",
    artist: "Soft Circuit",
    mood: "Focused",
    duration: "5:31",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    colors: ["#1c806f", "#71e6b4"],
    accent: "SS",
  },
  {
    id: 3,
    title: "Neon Pulse",
    artist: "Kairo Drive",
    mood: "Energetic",
    duration: "5:05",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    colors: ["#ff4b7d", "#ff9b45"],
    accent: "NP",
  },
  {
    id: 4,
    title: "Blue Room",
    artist: "Daylight FM",
    mood: "Calm",
    duration: "4:42",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    colors: ["#2774ff", "#58d7ff"],
    accent: "BR",
  },
  {
    id: 5,
    title: "Afterglow",
    artist: "Mira Vale",
    mood: "Dreamy",
    duration: "6:01",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    colors: ["#873aff", "#ff72b6"],
    accent: "AG",
  },
  {
    id: 6,
    title: "Open Skies",
    artist: "Northbound",
    mood: "Focused",
    duration: "5:18",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    colors: ["#e4982d", "#f9d777"],
    accent: "OS",
  },
];

const moods: Mood[] = ["All", "Dreamy", "Focused", "Energetic", "Calm"];

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
};

function Cover({ track, size = "card" }: { track: Track; size?: "card" | "small" | "hero" }) {
  const style = {
    "--cover-a": track.colors[0],
    "--cover-b": track.colors[1],
  } as CSSProperties;

  return (
    <div className={`cover cover-${size}`} style={style} aria-hidden="true">
      <span className="cover-glow" />
      <span className="cover-ring cover-ring-one" />
      <span className="cover-ring cover-ring-two" />
      <span className="cover-monogram">{track.accent}</span>
    </div>
  );
}

export default function Home() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [activeMood, setActiveMood] = useState<Mood>("All");
  const [currentId, setCurrentId] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.72);
  const [previousVolume, setPreviousVolume] = useState(0.72);
  const [liked, setLiked] = useState<number[]>([2, 5]);
  const [query, setQuery] = useState("");
  const [queueOpen, setQueueOpen] = useState(false);

  const currentIndex = tracks.findIndex((track) => track.id === currentId);
  const currentTrack = tracks[currentIndex] ?? tracks[0];

  const visibleTracks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tracks.filter((track) => {
      const moodMatches = activeMood === "All" || track.mood === activeMood;
      const queryMatches =
        !normalizedQuery ||
        track.title.toLowerCase().includes(normalizedQuery) ||
        track.artist.toLowerCase().includes(normalizedQuery) ||
        track.mood.toLowerCase().includes(normalizedQuery);
      return moodMatches && queryMatches;
    });
  }, [activeMood, query]);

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

  const playTrack = (id: number) => {
    if (id === currentId) {
      setIsPlaying((playing) => !playing);
      return;
    }
    setCurrentTime(0);
    setCurrentId(id);
    setIsPlaying(true);
  };

  const moveTrack = (direction: 1 | -1) => {
    const nextIndex = (currentIndex + direction + tracks.length) % tracks.length;
    setCurrentTime(0);
    setCurrentId(tracks[nextIndex].id);
    setIsPlaying(true);
  };

  const toggleLike = (id: number) => {
    setLiked((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id],
    );
  };

  const handleSeek = (nextTime: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const toggleMute = () => {
    if (volume > 0) {
      setPreviousVolume(volume);
      setVolume(0);
    } else {
      setVolume(previousVolume || 0.72);
    }
  };

  return (
    <div className="app-shell">
      <audio
        ref={audioRef}
        src={currentTrack.audio}
        preload="metadata"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={() => moveTrack(1)}
      />

      <aside className="sidebar" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="MoodZone home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className="brand-name">MoodZone</span>
        </a>

        <nav className="nav-stack">
          <a className="nav-item active" href="#top">
            <HomeIcon size={19} />
            <span>Home</span>
          </a>
          <a className="nav-item" href="#discover">
            <Compass size={19} />
            <span>Discover</span>
          </a>
          <a className="nav-item" href="#mood-mix">
            <Sparkles size={19} />
            <span>Mood Mix</span>
          </a>
          <a className="nav-item" href="#library">
            <LibraryIcon size={19} />
            <span>Library</span>
          </a>
        </nav>

        <div className="sidebar-section">
          <p>Your music</p>
          <a className="nav-item" href="#recent">
            <Disc3 size={19} />
            <span>Recently played</span>
          </a>
          <a className="nav-item" href="#liked">
            <Heart size={19} />
            <span>Liked songs</span>
          </a>
          <a className="nav-item" href="#radio">
            <Radio size={19} />
            <span>Your stations</span>
          </a>
        </div>

        <button className="create-playlist" type="button">
          <span className="plus-box"><Plus size={17} /></span>
          Create playlist
        </button>

        <div className="sidebar-card">
          <span className="sidebar-card-icon"><Headphones size={18} /></span>
          <p>Listening better</p>
          <span>Your likes shape tomorrow&apos;s Mood Mix.</span>
        </div>
      </aside>

      <main className="main-content" id="top">
        <header className="topbar">
          <label className="search-field">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Search music</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search songs, artists, or moods"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                <X size={17} />
              </button>
            )}
          </label>

          <div className="topbar-actions">
            <button className="icon-button notification" type="button" aria-label="Notifications">
              <Bell size={19} />
              <span />
            </button>
            <button className="profile-button" type="button">
              <span className="avatar">ES</span>
              <span className="profile-copy"><strong>Erick</strong><small>Listener</small></span>
              <ChevronDown size={16} />
            </button>
          </div>
        </header>

        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-noise" />
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={15} /> Your daily mood mix</span>
            <h1 id="hero-title">Your mood has a soundtrack.</h1>
            <p>Choose how you feel. We&apos;ll turn the moment into music that moves with you.</p>
            <div className="hero-actions">
              <button className="primary-button" type="button" onClick={() => playTrack(1)}>
                {isPlaying && currentId === 1 ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                Play my mix
              </button>
              <a className="secondary-button" href="#mood-mix">Choose a mood</a>
            </div>
            <div className="listener-note">
              <span className="listener-faces"><i>NV</i><i>SC</i><i>KD</i></span>
              <span><strong>Made for this moment</strong><small>Fresh independent sounds, matched by mood.</small></span>
            </div>
          </div>

          <div className="orbit-stage" aria-label="Interactive orbiting music selection">
            <span className="orbit-line orbit-line-one" />
            <span className="orbit-line orbit-line-two" />
            <span className="orbit-core"><span>YOUR</span><strong>ZONE</strong></span>
            {tracks.slice(0, 5).map((track, index) => (
              <button
                className={`orbit-card orbit-card-${index + 1} ${currentId === track.id ? "current" : ""}`}
                key={track.id}
                type="button"
                onClick={() => playTrack(track.id)}
                aria-label={`${isPlaying && currentId === track.id ? "Pause" : "Play"} ${track.title} by ${track.artist}`}
              >
                <Cover track={track} size="hero" />
                <span className="orbit-play">{isPlaying && currentId === track.id ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="content-section" id="mood-mix" aria-labelledby="mood-heading">
          <div className="section-heading split-heading">
            <div>
              <span className="section-kicker">Tune the atmosphere</span>
              <h2 id="mood-heading">What&apos;s your zone today?</h2>
            </div>
            <div className="mood-tabs" role="group" aria-label="Filter by mood">
              {moods.map((mood) => (
                <button
                  className={activeMood === mood ? "active" : ""}
                  key={mood}
                  type="button"
                  onClick={() => setActiveMood(mood)}
                  aria-pressed={activeMood === mood}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          {visibleTracks.length ? (
            <div className="track-grid" id="discover">
              {visibleTracks.slice(0, 4).map((track, index) => (
                <article className="track-card" key={track.id}>
                  <div className="track-artwork">
                    <Cover track={track} />
                    <button
                      className="card-play"
                      type="button"
                      onClick={() => playTrack(track.id)}
                      aria-label={`${isPlaying && currentId === track.id ? "Pause" : "Play"} ${track.title}`}
                    >
                      {isPlaying && currentId === track.id ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                    </button>
                    <span className="track-number">0{index + 1}</span>
                  </div>
                  <div className="track-card-copy">
                    <div><h3>{track.title}</h3><p>{track.artist}</p></div>
                    <button
                      className={`heart-button ${liked.includes(track.id) ? "liked" : ""}`}
                      type="button"
                      onClick={() => toggleLike(track.id)}
                      aria-label={`${liked.includes(track.id) ? "Unlike" : "Like"} ${track.title}`}
                    >
                      <Heart size={18} fill={liked.includes(track.id) ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <div className="track-meta"><span>{track.mood}</span><span>{track.duration}</span></div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={24} />
              <h3>No tracks found</h3>
              <p>Try another song, artist, or mood.</p>
              <button type="button" onClick={() => { setQuery(""); setActiveMood("All"); }}>Clear filters</button>
            </div>
          )}
        </section>

        <section className="content-section mix-section" id="library" aria-labelledby="mix-heading">
          <div className="section-heading">
            <span className="section-kicker">Picked for you</span>
            <h2 id="mix-heading">Stay inside the feeling</h2>
            <p>Longer mixes designed to keep your energy consistent.</p>
          </div>
          <div className="mix-layout">
            <article className="featured-mix">
              <div className="featured-orb" />
              <span className="featured-label">MoodZone original</span>
              <h3>Midnight<br />Focus</h3>
              <p>Deep electronic textures for quiet, clear thinking.</p>
              <div className="featured-footer">
                <button type="button" onClick={() => playTrack(2)} aria-label="Play Midnight Focus">
                  <Play size={19} fill="currentColor" />
                </button>
                <span>32 tracks · 2 hr 14 min</span>
              </div>
            </article>

            <div className="track-list" id="recent">
              {tracks.slice(1, 6).map((track, index) => (
                <article className={`track-row ${currentId === track.id ? "active" : ""}`} key={track.id}>
                  <button className="row-play" type="button" onClick={() => playTrack(track.id)} aria-label={`Play ${track.title}`}>
                    {currentId === track.id && isPlaying ? <Pause size={16} fill="currentColor" /> : <span>0{index + 1}</span>}
                  </button>
                  <Cover track={track} size="small" />
                  <div className="row-title"><strong>{track.title}</strong><span>{track.artist}</span></div>
                  <span className="row-mood">{track.mood}</span>
                  <span className="row-duration">{track.duration}</span>
                  <button className={`heart-button ${liked.includes(track.id) ? "liked" : ""}`} type="button" onClick={() => toggleLike(track.id)} aria-label={`Like ${track.title}`}>
                    <Heart size={17} fill={liked.includes(track.id) ? "currentColor" : "none"} />
                  </button>
                  <button className="more-button" type="button" aria-label={`More options for ${track.title}`}><MoreHorizontal size={19} /></button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <footer className="site-footer">
          <span className="footer-brand">MoodZone</span>
          <p>Music that meets you where you are.</p>
          <span>Demo audio provided by SoundHelix · Portfolio prototype</span>
        </footer>
      </main>

      <aside className={`queue-panel ${queueOpen ? "open" : ""}`} aria-label="Play queue">
        <div className="queue-header">
          <div><span>Up next</span><strong>{tracks.length} tracks</strong></div>
          <button type="button" onClick={() => setQueueOpen(false)} aria-label="Close queue"><X size={19} /></button>
        </div>
        <div className="queue-current">
          <Cover track={currentTrack} size="small" />
          <div><span>Now playing</span><strong>{currentTrack.title}</strong><small>{currentTrack.artist}</small></div>
        </div>
        <div className="queue-list">
          {tracks.filter((track) => track.id !== currentId).map((track) => (
            <button type="button" key={track.id} onClick={() => playTrack(track.id)}>
              <Cover track={track} size="small" />
              <span><strong>{track.title}</strong><small>{track.artist}</small></span>
              <small>{track.duration}</small>
            </button>
          ))}
        </div>
      </aside>
      {queueOpen && <button className="queue-scrim" type="button" onClick={() => setQueueOpen(false)} aria-label="Close queue" />}

      <div className="player" aria-label="Music player">
        <div className="player-track">
          <Cover track={currentTrack} size="small" />
          <div><strong>{currentTrack.title}</strong><span>{currentTrack.artist}</span></div>
          <button className={`heart-button ${liked.includes(currentId) ? "liked" : ""}`} type="button" onClick={() => toggleLike(currentId)} aria-label={`${liked.includes(currentId) ? "Unlike" : "Like"} current track`}>
            <Heart size={18} fill={liked.includes(currentId) ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="player-center">
          <div className="player-controls">
            <button type="button" aria-label="Shuffle"><Shuffle size={17} /></button>
            <button type="button" onClick={() => moveTrack(-1)} aria-label="Previous track"><SkipBack size={19} fill="currentColor" /></button>
            <button className="main-play" type="button" onClick={() => setIsPlaying((playing) => !playing)} aria-label={isPlaying ? "Pause" : "Play"}>
              {isPlaying ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
            </button>
            <button type="button" onClick={() => moveTrack(1)} aria-label="Next track"><SkipForward size={19} fill="currentColor" /></button>
            <button type="button" aria-label="Repeat"><Repeat2 size={17} /></button>
          </div>
          <div className="progress-wrap">
            <span>{formatTime(currentTime)}</span>
            <input
              className="range"
              type="range"
              min="0"
              max={duration || 100}
              value={Math.min(currentTime, duration || 100)}
              onChange={(event) => handleSeek(Number(event.target.value))}
              aria-label="Seek through track"
              aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
              style={{ "--range-progress": `${duration ? (currentTime / duration) * 100 : 0}%` } as CSSProperties}
            />
            <span>{formatTime(duration)}</span>
          </div>
        </div>
        <div className="player-tools">
          <button className={queueOpen ? "active" : ""} type="button" onClick={() => setQueueOpen((open) => !open)} aria-label="Open queue"><ListMusic size={19} /></button>
          <button type="button" onClick={toggleMute} aria-label={volume ? "Mute" : "Unmute"}>{volume ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>
          <input
            className="range volume-range"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="Volume"
            aria-valuetext={`${Math.round(volume * 100)} percent`}
            style={{ "--range-progress": `${volume * 100}%` } as CSSProperties}
          />
        </div>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <a className="active" href="#top"><HomeIcon size={20} /><span>Home</span></a>
        <a href="#discover"><Compass size={20} /><span>Discover</span></a>
        <a href="#mood-mix"><Sparkles size={20} /><span>Mood Mix</span></a>
        <a href="#library"><LibraryIcon size={20} /><span>Library</span></a>
      </nav>
    </div>
  );
}
