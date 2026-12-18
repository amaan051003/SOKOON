import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { motion, useReducedMotion } from "framer-motion";

import { Play, ArrowRight } from "lucide-react";

import useMusic from "../../hooks/useMusic.js";
import useAuth from "../../hooks/useAuth.js";

import Sidebar from "../../components/navigation/Sidebar";
import TopBar from "../../components/navigation/Topbar";

import SongCard from "../../components/music/SongCard";
import AlbumCard from "../../components/music/AlbumCard";
import MusicPlayer from "../../components/music/MusicPlayer";
import Queue from "../../components/music/Queue";

import musicianImg from "../../assets/images/manwithguiter.png";
import vinylImg from "../../assets/images/CD.png";
import radioImg from "../../assets/images/radio.png";
import flowerImg from "../../assets/images/flower.png";
import carpetImg from "../../assets/images/carpet.png";

const COLLECTIONS = [
  {
    id: "daily",
    title: "Daily Mix 1",
    description: "Your favourite in one mix.",
    artwork: vinylImg,
    filter: null,
  },
  {
    id: "retro",
    title: "Retro Classics",
    description: "Old is Gold.",
    artwork: radioImg,
    filter: /retro|classic|old|golden|ghazal|classical/i,
  },
  {
    id: "chill",
    title: "Chill Hindi",
    description: "Relax. Rewind. Repeat.",
    artwork: flowerImg,
    filter: /chill|romantic|soft|lofi|acoustic|sufi/i,
  },
];

// =============================================
// HELPER FUNCTIONS
// =============================================

const getSongId = (song) => song?._id || song?.id;

const getArtistName = (song) => {
  const artist = song?.artist;

  if (typeof artist === "string") {
    return artist;
  }

  return (
    artist?.artistName || artist?.name || song?.artistName || "Unknown Artist"
  );
};

const shuffleArray = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// =============================================
// SECTION TITLE
// =============================================

function SectionTitle({ title, action }) {
  return (
    <div className="mb-4 flex items-center gap-4">
      <h2
        className="
                shrink-0
                font-logo text-2xl md:text-3xl
            "
      >
        {title}
      </h2>

      <span
        className="
                h-px flex-1
                bg-foreground/20
            "
      />

      {action}
    </div>
  );
}

// =============================================
// HOME COMPONENT
// =============================================

export default function Home() {
  // =========================================
  // AUTH & MUSIC API
  // =========================================

  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { music = [], loading, error, fetchMusic } = useMusic();

  const reduce = useReducedMotion();

  // =========================================
  // UI STATE
  // =========================================

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);

  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  // =========================================
  // GLOBAL PLAYER STATE (HOME PAGE SCOPE)
  // =========================================

  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off");

  const [isFavorite, setIsFavorite] = useState(false);

  const [queue, setQueue] = useState([]);

  const [activeCollectionId, setActiveCollectionId] = useState(null);

  // =========================================
  // AUDIO REFS
  // =========================================

  const audioRef = useRef(null);
  const volumeRef = useRef(volume);
  const queueRef = useRef([]);
  const currentSongRef = useRef(null);
  const playbackListRef = useRef([]);
  const activeCollectionIdRef = useRef(null);
  const playRequestIdRef = useRef(0);

  const repeatModeRef = useRef("off");
  const isShuffleRef = useRef(false);
  const nextTrackRef = useRef(null);

  // =========================================
  // PUBLISHED MUSIC
  // =========================================

  const songs = useMemo(() => {
    return (music || [])
      .filter((song) => song?.isPublished !== false)
      .filter((song) => song?.uri)
      .map((song) => ({
        ...song,
        coverImage: song.coverImage || song.artist?.profileImage || null,
      }));
  }, [music]);

  // =========================================
  // KEEP REFS SYNCHRONIZED
  // =========================================

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

  useEffect(() => {
    repeatModeRef.current = repeatMode;

    if (audioRef.current) {
      audioRef.current.loop = repeatMode === "one";
    }
  }, [repeatMode]);

  useEffect(() => {
    isShuffleRef.current = isShuffle;
  }, [isShuffle]);

  // =========================================
  // SINGLE AUDIO INSTANCE
  // =========================================

  useEffect(() => {
    const audio = new Audio();

    audio.preload = "metadata";
    audio.volume = volumeRef.current;

    audioRef.current = audio;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handleMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      if (repeatModeRef.current === "one") return;

      nextTrackRef.current?.();
    };

    const handleError = () => {
      setIsPlaying(false);

      console.error("[Sokoon Player] Unable to load audio.", audio.error);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleMetadata);
    audio.addEventListener("durationchange", handleMetadata);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.pause();

      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleMetadata);
      audio.removeEventListener("durationchange", handleMetadata);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);

      audio.removeAttribute("src");
      audio.load();

      audioRef.current = null;
    };
  }, []);

  // =========================================
  // VOLUME
  // =========================================

  useEffect(() => {
    volumeRef.current = volume;
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // =========================================
  // PLAY SONG
  // =========================================

  const playSong = useCallback(
    async (song, { trackList, updateQueue = true, collectionId } = {}) => {
      if (!song?.uri) {
        console.warn("[Sokoon] Invalid song or missing audio URI.");
        return;
      }

      const audio = audioRef.current;

      if (!audio) return;

      const requestId = ++playRequestIdRef.current;

      setCurrentSong(song);
      currentSongRef.current = song;

      if (collectionId !== undefined) {
        activeCollectionIdRef.current = collectionId;
        setActiveCollectionId(collectionId);
      }

      setCurrentTime(0);
      setDuration(Number(song.duration) || 0);
      setIsFavorite(false);

      if (Array.isArray(trackList)) {
        playbackListRef.current = trackList;
      }

      if (updateQueue) {
        const activeList = Array.isArray(trackList)
          ? trackList
          : playbackListRef.current.length
            ? playbackListRef.current
            : songs;

        const currentId = getSongId(song);
        let upcoming;

        if (isShuffleRef.current) {
          upcoming = shuffleArray(
            activeList.filter((item) => getSongId(item) !== currentId),
          );
        } else {
          const index = activeList.findIndex(
            (item) => getSongId(item) === currentId,
          );
          upcoming = index >= 0 ? activeList.slice(index + 1) : [];
        }

        queueRef.current = upcoming;
        setQueue(upcoming);
      }

      audio.pause();
      audio.src = song.uri;
      audio.load();

      try {
        await audio.play();
        if (requestId !== playRequestIdRef.current) return;
      } catch (err) {
        if (requestId !== playRequestIdRef.current || err?.name === "AbortError") {
          return;
        }
        setIsPlaying(false);
        console.error("[Sokoon Player] Playback failed:", err);
      }
    },
    [songs],
  );

  // =========================================
  // NEXT TRACK
  // =========================================

  const nextTrack = useCallback(async () => {
    const upcoming = queueRef.current;
    const activeSong = currentSongRef.current;

    // Play next queued song without overwriting active playbackListRef
    if (upcoming.length > 0) {
      const [nextSong, ...remaining] = upcoming;

      queueRef.current = remaining;
      setQueue(remaining);

      await playSong(nextSong, {
        updateQueue: false,
      });

      return;
    }

    // Continue through the active playback list (collection or catalogue)
    const list = playbackListRef.current.length ? playbackListRef.current : songs;

    const currentIndex = list.findIndex(
      (song) => getSongId(song) === getSongId(activeSong),
    );

    if (isShuffleRef.current && list.length > 1) {
      const available = list.filter(
        (song) => getSongId(song) !== getSongId(activeSong),
      );

      const nextSong = available[Math.floor(Math.random() * available.length)];

      if (nextSong) {
        await playSong(nextSong, { updateQueue: false });
        return;
      }
    }

    if (currentIndex >= 0 && currentIndex < list.length - 1) {
      await playSong(list[currentIndex + 1], {
        updateQueue: false,
      });

      return;
    }

    // Repeat entire active list
    if (repeatModeRef.current === "all" && list.length > 0) {
      await playSong(list[0], {
        trackList: list,
        updateQueue: true,
        collectionId: activeCollectionIdRef.current,
      });
    }
  }, [songs, playSong]);

  useEffect(() => {
    nextTrackRef.current = nextTrack;
  }, [nextTrack]);

  // =========================================
  // PREVIOUS TRACK
  // =========================================

  const previousTrack = useCallback(async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }

    const activeSong = currentSongRef.current;

    const list = playbackListRef.current.length
      ? playbackListRef.current
      : songs;

    const index = list.findIndex(
      (song) => getSongId(song) === getSongId(activeSong),
    );

    if (index > 0) {
      await playSong(list[index - 1], {
        trackList: list,
        updateQueue: true,
        collectionId: activeCollectionIdRef.current,
      });
    }
  }, [songs, playSong]);

  // =========================================
  // PLAY / PAUSE
  // =========================================

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (!currentSongRef.current) {
      if (songs.length > 0) {
        await playSong(songs[0], { trackList: songs, collectionId: null });
      }

      return;
    }

    if (audio.paused) {
      try {
        await audio.play();
      } catch (err) {
        console.error("[Sokoon Player] Play failed:", err);
      }
    } else {
      audio.pause();
    }
  }, [songs, playSong]);

  // =========================================
  // SEEK
  // =========================================

  const seek = useCallback((time) => {
    const audio = audioRef.current;

    if (!audio || !Number.isFinite(time)) return;

    audio.currentTime = Math.max(0, Math.min(time, audio.duration || 0));
  }, []);

  // =========================================
  // SHUFFLE
  // =========================================

  const toggleShuffle = () => {
    const next = !isShuffleRef.current;

    isShuffleRef.current = next;
    setIsShuffle(next);

    if (next) {
      const shuffled = shuffleArray(queueRef.current);

      queueRef.current = shuffled;
      setQueue(shuffled);
    }
  };

  const shuffleQueue = () => {
    const shuffled = shuffleArray(queueRef.current);

    queueRef.current = shuffled;
    setQueue(shuffled);

    isShuffleRef.current = true;
    setIsShuffle(true);
  };

  // =========================================
  // REPEAT
  // =========================================

  const toggleRepeat = () => {
    setRepeatMode((previous) => {
      const next =
        previous === "off" ? "all" : previous === "all" ? "one" : "off";

      repeatModeRef.current = next;

      return next;
    });
  };

  // =========================================
  // VOLUME AND MUTE
  // =========================================

  const toggleMute = () => {
    setIsMuted((previous) => !previous);
  };

  const changeVolume = (value) => {
    const next = Math.min(1, Math.max(0, value));

    setVolume(next);

    if (next > 0) {
      setIsMuted(false);
    }
  };

  // =========================================
  // FAVORITES
  // =========================================

  const toggleFavorite = () => {
    setIsFavorite((previous) => !previous);
  };

  // =========================================
  // QUEUE MANAGEMENT
  // =========================================

  const removeFromQueue = (song) => {
    const updated = queueRef.current.filter(
      (item) => getSongId(item) !== getSongId(song),
    );

    queueRef.current = updated;
    setQueue(updated);
  };

  const clearQueue = () => {
    queueRef.current = [];
    setQueue([]);
  };

  const reorderQueue = (updatedQueue) => {
    queueRef.current = updatedQueue;
    setQueue(updatedQueue);
  };

  const playQueueSong = async (song) => {
    const index = queueRef.current.findIndex(
      (item) => getSongId(item) === getSongId(song),
    );

    const remaining =
      index >= 0 ? queueRef.current.slice(index + 1) : queueRef.current;

    queueRef.current = remaining;
    setQueue(remaining);

    await playSong(song, {
      updateQueue: false,
    });
  };

  // =========================================
  // COLLECTION PLAYBACK
  // =========================================

  const playCollection = async (collection) => {
    const tracks = collection?.tracks || [];

    if (!tracks.length) return;

    await playSong(tracks[0], {
      trackList: tracks,
      updateQueue: true,
      collectionId: collection.id,
    });
  };

  // =========================================
  // SEARCH
  // =========================================

  const normalizedQuery = query.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!normalizedQuery) return songs;

    return songs.filter((song) => {
      const values = [song.title, getArtistName(song), song.genre];

      return values.some(
        (value) =>
          typeof value === "string" &&
          value.toLowerCase().includes(normalizedQuery),
      );
    });
  }, [songs, normalizedQuery]);

  const visibleSongs =
    showAll || normalizedQuery ? matches : matches.slice(0, 5);

  // =========================================
  // CURATED COLLECTION DATA
  // =========================================

  const collections = useMemo(() => {
    return COLLECTIONS.map((collection) => {
      const tracks =
        collection.id === "daily"
          ? songs.slice(0, 10)
          : songs
              .filter((song) => {
                const searchable = [song.title, getArtistName(song), song.genre]
                  .filter(Boolean)
                  .join(" ");

                return collection.filter?.test(searchable);
              })
              .slice(0, 10);

      return {
        id: collection.id,
        title: collection.title,
        description: collection.description,
        artwork: collection.artwork,
        artist: "Various Artists",
        tracks,
        trackCount: tracks.length,
      };
    });
  }, [songs]);

  // =========================================
  // ANIMATION
  // =========================================

  const enter = {
    initial: reduce ? false : { opacity: 0, y: 16 },

    animate: {
      opacity: 1,
      y: 0,
    },

    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  };

  // =========================================
  // MUSIC CONTENT STATES
  // =========================================

  let musicContent;

  if (loading) {
    musicContent = (
      <div
        className="
                    grid grid-cols-2 gap-4
                    sm:grid-cols-3 xl:grid-cols-5
                "
        role="status"
        aria-label="Loading music"
      >
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="
                            aspect-[4/3]
                            rounded-[18px]
                            bg-foreground/10
                            motion-safe:animate-pulse
                        "
          />
        ))}
      </div>
    );
  } else if (error) {
    musicContent = (
      <div
        role="alert"
        className="
                    rounded-xl
                    border border-foreground/15
                    p-6 font-mono text-sm
                "
      >
        <p>
          We couldn't load your music. Please check your connection and try
          again.
        </p>

        <button
          type="button"
          onClick={() => fetchMusic()}
          className="
                        mt-4 rounded-full
                        border border-current
                        px-5 py-2
                        transition-colors
                        hover:bg-foreground/5
                    "
        >
          Retry
        </button>
      </div>
    );
  } else if (matches.length === 0) {
    musicContent = (
      <div className="py-10 text-center">
        <p className="font-logo text-2xl">
          {normalizedQuery
            ? "No melodies found."
            : "The music is quiet for now."}
        </p>

        <p
          className="
                    mt-2 font-mono text-xs
                    text-foreground/55
                "
        >
          {normalizedQuery
            ? `No songs match "${query.trim()}". Try another search.`
            : "Published songs will appear here."}
        </p>
      </div>
    );
  } else {
    musicContent = (
      <div className="flex flex-col gap-3">
        {visibleSongs.map((song, index) => {
          const songId = getSongId(song);

          const currentlyPlaying =
            getSongId(currentSong) === songId && isPlaying;

          return (
            <motion.div
              key={songId}
              {...enter}
              transition={{
                duration: 0.35,
                delay: reduce ? 0 : Math.min(index, 4) * 0.05,
              }}
            >
              <SongCard
                variant="row"
                song={song}
                isPlaying={currentlyPlaying}
                onPlay={() => {
                  playSong(song, {
                    trackList: songs,
                    updateQueue: true,
                    collectionId: null,
                  });
                }}
                onPause={togglePlay}
              />
            </motion.div>
          );
        })}
      </div>
    );
  }

  // =========================================
  // RENDER
  // =========================================

  return (
    <div
      className="
            relative min-h-screen
            overflow-x-clip
            bg-background
            text-foreground
        "
    >
      {/* SIDEBAR */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        playlists={collections.map((col) => ({
          id: col.id,
          title: col.title,
          songCount: col.trackCount,
          artwork: col.artwork,
        }))}
        onSelectPlaylist={(playlist) => {
          const matched = collections.find((col) => col.id === playlist.id);
          if (matched?.tracks?.length) {
            playCollection(matched);
          }
        }}
      />

      {/* TOP BAR */}
      <TopBar
        user={user || {}}
        onMenuClick={() => setSidebarOpen(true)}
        searchValue={query}
        onSearchChange={setQuery}
        onSearchSubmit={setQuery}
        onProfileClick={() => navigate("/profile")}
        onLogout={async () => {
          await logout();
          navigate("/", { replace: true });
        }}
      />

      {/* MAIN CONTENT */}
      <main
        className="
                mx-auto max-w-7xl
                space-y-10
                px-4 sm:px-6 md:px-10
                pb-44 pt-6
            "
      >
        {/* HERO SECTION */}
        {!normalizedQuery && (
          <motion.section
            {...enter}
            className="
                            grid items-center gap-8
                            md:grid-cols-[2fr_3fr]
                        "
          >
            <div>
              <p
                className="
                                font-mono text-xs
                                tracking-[0.2em]
                            "
              >
                FEATURED
              </p>

              <h1
                className="
                                mt-3 font-logo
                                text-5xl
                                leading-[0.95]
                                sm:text-6xl
                                lg:text-7xl
                            "
              >
                Journeys
                <br />
                Through{" "}
                <em
                  className="
                                    italic
                                    text-[#8a4a2b]
                                    dark:text-[#c99a6b]
                                "
                >
                  Indian
                </em>
                <br />
                Music.
              </h1>

              <p
                className="
                                mt-5 max-w-sm
                                font-mono text-xs
                                leading-6 tracking-widest
                            "
              >
                CURATED SOUNDS FROM A RICHER INDIA.
              </p>

              <button
                type="button"
                disabled={!songs.length}
                onClick={() => {
                  playSong(songs[0], {
                    trackList: songs,
                    updateQueue: true,
                    collectionId: null,
                  });
                }}
                className="
                                    mt-6 flex items-center gap-3
                                    rounded-full
                                    bg-[#3d2212]
                                    px-7 py-3
                                    font-logo text-[#fffaf2]
                                    transition-all duration-300
                                    hover:-translate-y-0.5
                                    hover:bg-[#70452b]
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                    dark:bg-[#a16b42]
                                    dark:hover:bg-[#bd895e]
                                "
              >
                <Play size={16} fill="currentColor" />
                Listen Now
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="relative min-w-0">
              <div className="grid grid-cols-12 items-end gap-2 sm:gap-3">
                <div className="col-span-5 overflow-hidden rounded-t-[80px] rounded-b-2xl border border-foreground/10 bg-foreground/5 aspect-[3/4]">
                  <img
                    src={musicianImg}
                    alt="Indian classical musician playing sitar"
                    className="h-full w-full object-cover transition-transform duration-700 motion-safe:hover:scale-[1.03]"
                  />
                </div>
                <div className="col-span-4 flex flex-col gap-2 sm:gap-3">
                  <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/5 aspect-[4/3]">
                    <img
                      src={radioImg}
                      alt="Vintage radio with flowers"
                      className="h-full w-full object-cover transition-transform duration-700 motion-safe:hover:scale-[1.03]"
                    />
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/5 aspect-[4/3]">
                    <img
                      src={carpetImg}
                      alt="Traditional Indian patterned carpet"
                      className="h-full w-full object-cover transition-transform duration-700 motion-safe:hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <div className="col-span-3 overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/5 aspect-[3/5]">
                  <img
                    src={flowerImg}
                    alt="Bougainvillea flowers in warm sunlight"
                    className="h-full w-full object-cover transition-transform duration-700 motion-safe:hover:scale-[1.03]"
                  />
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* RECENTLY ADDED / SEARCH RESULTS */}
        <section>
          <SectionTitle
            title={normalizedQuery ? "Search Results" : "Recently Added"}
            action={
              !normalizedQuery &&
              matches.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAll((previous) => !previous)}
                  className="
                                        flex shrink-0 items-center gap-2
                                        font-mono text-xs
                                        transition-opacity
                                        hover:opacity-60
                                    "
                >
                  {showAll ? "Show Less" : "View All"}
                  <ArrowRight size={14} />
                </button>
              )
            }
          />

          {musicContent}
        </section>

        {/* MADE FOR YOU */}
        {!normalizedQuery && (
          <section>
            <SectionTitle title="Made For You" />

            <div
              className="
                            grid gap-4
                            md:grid-cols-2
                            xl:grid-cols-3
                        "
            >
              {collections.map((collection) => (
                <AlbumCard
                  key={collection.id}
                  album={collection}
                  onPlay={
                    collection.tracks.length > 0
                      ? () => playCollection(collection)
                      : undefined
                  }
                  isPlaying={activeCollectionId === collection.id && isPlaying}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* QUEUE DRAWER */}
      <Queue
        isOpen={queueOpen}
        onClose={() => setQueueOpen(false)}
        currentSong={currentSong}
        queue={queue}
        onPlay={playQueueSong}
        onRemove={removeFromQueue}
        onClear={clearQueue}
        onShuffle={shuffleQueue}
        onReorder={reorderQueue}
      />

      {/* PERSISTENT MUSIC PLAYER */}
      <MusicPlayer
        currentSong={currentSong}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        isFavorite={isFavorite}
        isShuffle={isShuffle}
        repeatMode={repeatMode}
        isQueueOpen={queueOpen}
        onTogglePlay={togglePlay}
        onPrevious={previousTrack}
        onNext={nextTrack}
        onSeek={seek}
        onVolumeChange={changeVolume}
        onToggleMute={toggleMute}
        onToggleShuffle={toggleShuffle}
        onToggleRepeat={toggleRepeat}
        onToggleFavorite={toggleFavorite}
        onToggleQueue={() => setQueueOpen((previous) => !previous)}
        onToggleFullscreen={
          typeof document !== "undefined" && document.fullscreenEnabled
            ? () => {
                if (!document.fullscreenElement) {
                  document.documentElement.requestFullscreen?.().catch(() => {});
                } else {
                  document.exitFullscreen?.().catch(() => {});
                }
              }
            : undefined
        }
      />
    </div>
  );
}
