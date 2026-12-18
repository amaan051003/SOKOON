import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import {
  X,
  Shuffle,
  Trash2,
  GripVertical,
  Music2,
  AudioLines,
  Play,
  MoreVertical,
  ListMusic,
} from "lucide-react";

const easing = [0.22, 1, 0.36, 1];

// Format track duration
const formatDuration = (duration) => {
  if (typeof duration === "string") return duration;

  if (!Number.isFinite(duration) || duration < 0) {
    return "--:--";
  }

  const minutes = Math.floor(duration / 60);
  const seconds = Math.floor(duration % 60);

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

// Get artist name
const getArtistName = (song) => {
  const artist = song?.artist;

  if (typeof artist === "string") return artist;

  return (
    artist?.artistName || artist?.name || song?.artistName || "Unknown Artist"
  );
};

// Get artwork
const getArtwork = (song) => {
  return (
    song?.coverImage || song?.artist?.profileImage || song?.artwork || null
  );
};

// Queue component
const Queue = ({
  isOpen = false,
  onClose,

  currentSong = null,
  queue = [],

  onPlay,
  onRemove,
  onClear,
  onShuffle,
  onReorder,
  onMore,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const [draggedIndex, setDraggedIndex] = useState(null);

  const totalSongs = queue.length + (currentSong ? 1 : 0);

  // Handle queue reordering
  const handleDragStart = (event, index) => {
    setDraggedIndex(index);

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (event, targetIndex) => {
    event.preventDefault();

    const sourceIndex =
      draggedIndex ?? Number(event.dataTransfer.getData("text/plain"));

    if (
      !Number.isInteger(sourceIndex) ||
      sourceIndex < 0 ||
      sourceIndex >= queue.length ||
      sourceIndex === targetIndex
    ) {
      setDraggedIndex(null);
      return;
    }

    const updatedQueue = [...queue];

    const [movedSong] = updatedQueue.splice(sourceIndex, 1);

    updatedQueue.splice(targetIndex, 0, movedSong);

    onReorder?.(updatedQueue);

    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Close panel
  const handleClose = () => {
    setDraggedIndex(null);
    onClose?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ================================= */}
          {/* BACKDROP */}
          {/* ================================= */}

          <motion.div
            key="queue-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.35,
              ease: easing,
            }}
            onClick={handleClose}
            className="
                            fixed inset-0 z-40
                            bg-black/35
                            backdrop-blur-[2px]
                        "
            aria-hidden="true"
          />

          {/* ================================= */}
          {/* QUEUE DRAWER */}
          {/* ================================= */}

          <motion.aside
            key="queue-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Music queue"
            initial={
              shouldReduceMotion ? { opacity: 1 } : { x: "100%", opacity: 0.6 }
            }
            animate={{
              x: 0,
              opacity: 1,
            }}
            exit={
              shouldReduceMotion ? { opacity: 0 } : { x: "100%", opacity: 0.6 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.5,
              ease: easing,
            }}
            className="
                            fixed right-3 top-3 bottom-3
                            z-50

                            flex w-[min(440px,calc(100vw-24px))]
                            flex-col overflow-hidden

                            rounded-[28px]
                            border border-[#cbb69f]/60

                            bg-[#f0eee9]
                            text-[#1c1a1a]

                            shadow-[-15px_0_50px_rgba(40,24,14,0.16)]

                            dark:border-[#60442f]/70
                            dark:bg-[#1c1a1a]
                            dark:text-[#fffffc]
                            dark:shadow-[-15px_0_50px_rgba(0,0,0,0.4)]
                        "
          >
            {/* ================================= */}
            {/* QUEUE HEADER */}
            {/* ================================= */}

            <header
              className="
                            flex shrink-0
                            items-start justify-between
                            border-b border-[#cbbba9]/70
                            px-6 pb-5 pt-6

                            dark:border-[#594536]
                            sm:px-7
                        "
            >
              <div>
                <div className="flex items-center gap-3">
                  <h2
                    className="
                                        font-logo
                                        text-3xl sm:text-4xl
                                        leading-none
                                    "
                  >
                    Queue
                  </h2>

                  <ListMusic
                    size={20}
                    strokeWidth={1.4}
                    className="opacity-50"
                  />
                </div>

                <p
                  className="
                                    mt-3 font-mono
                                    text-xs uppercase
                                    tracking-[0.2em]
                                    text-[#806c5b]
                                    dark:text-[#c7b4a1]
                                "
                >
                  {totalSongs} Songs
                </p>
              </div>

              {/* Header Actions */}
              <div
                className="
                                flex items-center gap-1
                            "
              >
                <motion.button
                  type="button"
                  onClick={onShuffle}
                  disabled={!queue.length || !onShuffle}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
                  aria-label="Shuffle queue"
                  className="
                                        grid size-10
                                        place-items-center
                                        rounded-full
                                        transition-colors duration-300
                                        hover:bg-[#e4d9ca]
                                        disabled:opacity-35
                                        dark:hover:bg-white/10
                                    "
                >
                  <Shuffle size={19} />
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onClear}
                  disabled={!queue.length || !onClear}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
                  aria-label="Clear queue"
                  className="
                                        grid size-10
                                        place-items-center
                                        rounded-full
                                        transition-colors duration-300
                                        hover:bg-[#e4d9ca]
                                        hover:text-[#a34c36]
                                        disabled:opacity-35
                                        dark:hover:bg-white/10
                                    "
                >
                  <Trash2 size={18} />
                </motion.button>

                <motion.button
                  type="button"
                  onClick={handleClose}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
                  aria-label="Close queue"
                  className="
                                        grid size-10
                                        place-items-center
                                        rounded-full
                                        transition-colors duration-300
                                        hover:bg-[#e4d9ca]
                                        dark:hover:bg-white/10
                                    "
                >
                  <X size={22} strokeWidth={1.5} />
                </motion.button>
              </div>
            </header>

            {/* ================================= */}
            {/* SCROLLABLE QUEUE CONTENT */}
            {/* ================================= */}

            <div
              className="
                            min-h-0 flex-1
                            overflow-y-auto
                            overscroll-contain
                            px-5 py-5 sm:px-6
                        "
            >
              {/* ================================= */}
              {/* NOW PLAYING */}
              {/* ================================= */}

              <section>
                <h3
                  className="
                                    mb-3
                                    font-logo text-xl
                                    italic
                                    text-[#624630]
                                    dark:text-[#d6b697]
                                "
                >
                  Now Playing
                </h3>

                {currentSong ? (
                  <div
                    className="
                                        flex items-center gap-3
                                        rounded-[17px]
                                        bg-[#ead8c4]/75
                                        p-3

                                        dark:bg-[#36271d]
                                    "
                  >
                    {/* Current Artwork */}
                    <div
                      className="
                                            relative size-[76px]
                                            shrink-0 overflow-hidden
                                            rounded-xl
                                            bg-[#d5c2aa]
                                        "
                    >
                      {getArtwork(currentSong) ? (
                        <img
                          src={getArtwork(currentSong)}
                          alt=""
                          className="
                                                        h-full w-full
                                                        object-cover
                                                    "
                        />
                      ) : (
                        <div
                          className="
                                                    flex h-full w-full
                                                    items-center justify-center
                                                    bg-[#65442f]
                                                    text-white
                                                "
                        >
                          <Music2 size={25} />
                        </div>
                      )}

                      {/* Active Equalizer */}
                      <div
                        className="
                                                absolute bottom-1 right-1
                                                flex items-end gap-[2px]
                                                rounded bg-black/50
                                                px-1.5 py-1
                                            "
                      >
                        {[0, 1, 2].map((bar) => (
                          <motion.span
                            key={bar}
                            animate={
                              shouldReduceMotion
                                ? { scaleY: 0.7 }
                                : {
                                    scaleY: [0.3, 1, 0.5, 0.3],
                                  }
                            }
                            transition={{
                              duration: 0.8 + bar * 0.15,
                              repeat: shouldReduceMotion ? 0 : Infinity,
                              delay: bar * 0.1,
                            }}
                            className="
                                                            h-3 w-[2px]
                                                            origin-bottom
                                                            rounded-full
                                                            bg-[#f0cba4]
                                                        "
                          />
                        ))}
                      </div>
                    </div>

                    {/* Current Song Details */}
                    <div className="min-w-0 flex-1">
                      <h4
                        className="
                                                truncate
                                                font-logo text-lg
                                                text-[#251a14]
                                                dark:text-[#fffffc]
                                            "
                      >
                        {currentSong.title || "Untitled Song"}
                      </h4>

                      <p
                        className="
                                                mt-1 truncate
                                                font-mono text-xs
                                                text-[#806c5b]
                                                dark:text-[#c7b4a1]
                                            "
                      >
                        {getArtistName(currentSong)}
                      </p>

                      <p
                        className="
                                                mt-2 font-mono
                                                text-[9px] uppercase
                                                tracking-[0.2em]
                                                text-[#9b6847]
                                            "
                      >
                        Currently Playing
                      </p>
                    </div>

                    {onMore && (
                      <button
                        type="button"
                        onClick={() => onMore(currentSong)}
                        aria-label="More options for current song"
                        className="
                                                    grid size-9 shrink-0
                                                    place-items-center
                                                    rounded-full
                                                    transition-colors
                                                    hover:bg-black/5
                                                    dark:hover:bg-white/10
                                                "
                      >
                        <MoreVertical size={19} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div
                    className="
                                        rounded-xl
                                        border border-dashed
                                        border-[#cbbba9]
                                        px-4 py-6
                                        text-center
                                        dark:border-[#594536]
                                    "
                  >
                    <Music2 size={26} className="mx-auto opacity-40" />

                    <p
                      className="
                                            mt-3 font-mono
                                            text-xs opacity-60
                                        "
                    >
                      Nothing is playing right now.
                    </p>
                  </div>
                )}
              </section>

              {/* ================================= */}
              {/* UP NEXT */}
              {/* ================================= */}

              <section className="mt-7">
                <div
                  className="
                                    mb-4 flex
                                    items-center justify-between
                                "
                >
                  <h3
                    className="
                                        font-logo text-xl italic
                                    "
                  >
                    Up Next
                  </h3>

                  <span
                    className="
                                        font-mono text-[10px]
                                        uppercase tracking-wider
                                        text-[#806c5b]
                                        dark:text-[#c7b4a1]
                                    "
                  >
                    {queue.length} Tracks
                  </span>
                </div>

                {/* Empty Queue */}
                {queue.length === 0 ? (
                  <div
                    className="
                                        flex flex-col
                                        items-center
                                        justify-center
                                        py-12 text-center
                                    "
                  >
                    <AudioLines
                      size={34}
                      strokeWidth={1}
                      className="opacity-30"
                    />

                    <p
                      className="
                                            mt-4 font-logo
                                            text-xl
                                        "
                    >
                      Your queue is quiet.
                    </p>

                    <p
                      className="
                                            mt-2 max-w-[220px]
                                            font-mono text-xs
                                            leading-6 opacity-55
                                        "
                    >
                      Add some songs and let the music continue.
                    </p>
                  </div>
                ) : (
                  <motion.ul layout className="space-y-1">
                    <AnimatePresence initial={false}>
                      {queue.map((song, index) => {
                        const songId =
                          song._id || song.id || `${song.title}-${index}`;

                        const artwork = getArtwork(song);

                        return (
                          <motion.li
                            key={songId}
                            layout
                            initial={
                              shouldReduceMotion
                                ? false
                                : {
                                    opacity: 0,
                                    x: 12,
                                  }
                            }
                            animate={{
                              opacity: 1,
                              x: 0,
                            }}
                            exit={{
                              opacity: 0,
                              x: -15,
                            }}
                            transition={{
                              duration: 0.3,
                              ease: easing,
                            }}
                            draggable
                            onDragStart={(event) =>
                              handleDragStart(event, index)
                            }
                            onDragOver={handleDragOver}
                            onDrop={(event) => handleDrop(event, index)}
                            onDragEnd={handleDragEnd}
                            className={`
                                                            group relative
                                                            flex items-center
                                                            gap-2
                                                            rounded-xl
                                                            px-1.5 py-2
                                                            transition-colors duration-300

                                                            hover:bg-[#e8ddcf]/60
                                                            dark:hover:bg-white/5

                                                            ${
                                                              draggedIndex ===
                                                              index
                                                                ? "opacity-40"
                                                                : ""
                                                            }
                                                        `}
                          >
                            {/* Drag Handle */}
                            <button
                              type="button"
                              draggable
                              onDragStart={(event) =>
                                handleDragStart(event, index)
                              }
                              onDragEnd={handleDragEnd}
                              aria-label={`Reorder ${song.title}`}
                              title="Drag to reorder"
                              className="
                                                                grid size-7
                                                                shrink-0
                                                                cursor-grab
                                                                place-items-center
                                                                rounded-md
                                                                text-[#806c5b]/60
                                                                hover:text-[#573824]
                                                                active:cursor-grabbing
                                                                dark:text-[#c7b4a1]/60
                                                                dark:hover:text-white
                                                            "
                            >
                              <GripVertical size={17} />
                            </button>

                            {/* Track Artwork */}
                            <div
                              className="
                                                            relative size-[64px]
                                                            shrink-0
                                                            overflow-hidden
                                                            rounded-xl
                                                            bg-[#d5c2aa]
                                                        "
                            >
                              {artwork ? (
                                <img
                                  src={artwork}
                                  alt=""
                                  loading="lazy"
                                  className="
                                                                        h-full w-full
                                                                        object-cover
                                                                        transition-transform
                                                                        duration-500
                                                                        group-hover:scale-105
                                                                    "
                                />
                              ) : (
                                <div
                                  className="
                                                                    flex h-full w-full
                                                                    items-center justify-center
                                                                    bg-[#65442f]
                                                                    text-white
                                                                "
                                >
                                  <Music2 size={21} />
                                </div>
                              )}
                            </div>

                            {/* Track Information */}
                            <button
                              type="button"
                              onClick={() => onPlay?.(song)}
                              disabled={!onPlay}
                              className="
                                                                min-w-0 flex-1
                                                                text-left
                                                                disabled:cursor-default
                                                            "
                            >
                              <h4
                                className="
                                                                truncate
                                                                font-logo text-base
                                                                text-[#251a14]
                                                                dark:text-[#fffffc]
                                                            "
                              >
                                {song.title || "Untitled Song"}
                              </h4>

                              <p
                                className="
                                                                mt-1 truncate
                                                                font-mono text-[11px]
                                                                text-[#806c5b]
                                                                dark:text-[#c7b4a1]
                                                            "
                              >
                                {getArtistName(song)}
                              </p>
                            </button>

                            {/* Duration */}
                            <span
                              className="
                                                            hidden shrink-0
                                                            font-mono text-[11px]
                                                            tabular-nums
                                                            text-[#806c5b]
                                                            dark:text-[#c7b4a1]
                                                            sm:block
                                                        "
                            >
                              {formatDuration(song.duration)}
                            </span>

                            {/* More Options */}
                            {onMore && (
                              <button
                                type="button"
                                onClick={() => onMore(song)}
                                aria-label={`More options for ${song.title}`}
                                className="
                                                                    grid size-8
                                                                    shrink-0
                                                                    place-items-center
                                                                    rounded-full
                                                                    text-[#806c5b]
                                                                    transition-colors
                                                                    hover:bg-black/5
                                                                    hover:text-[#251a14]
                                                                    dark:text-[#c7b4a1]
                                                                    dark:hover:bg-white/10
                                                                    dark:hover:text-white
                                                                "
                              >
                                <MoreVertical size={18} />
                              </button>
                            )}

                            {/* Remove Track */}
                            {onRemove && (
                              <button
                                type="button"
                                onClick={() => onRemove(song)}
                                aria-label={`Remove ${song.title} from queue`}
                                className="
                                                                    grid size-8
                                                                    shrink-0
                                                                    place-items-center
                                                                    rounded-full
                                                                    text-[#9b6847]
                                                                    transition-colors
                                                                    hover:bg-[#9b6847]/10
                                                                "
                              >
                                <X size={16} />
                              </button>
                            )}

                            {/* Row Divider */}
                            {index !== queue.length - 1 && (
                              <span
                                className="
                                                                pointer-events-none
                                                                absolute bottom-0
                                                                left-[43px] right-2
                                                                h-px
                                                                bg-[#cbbba9]/60
                                                                dark:bg-[#594536]/70
                                                            "
                              />
                            )}
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                  </motion.ul>
                )}
              </section>
            </div>

            {/* ================================= */}
            {/* QUEUE FOOTER */}
            {/* ================================= */}

            <footer
              className="
                            flex shrink-0
                            items-center justify-between
                            border-t border-[#cbbba9]/70
                            bg-[#f0eee9]
                            px-6 py-4

                            dark:border-[#594536]
                            dark:bg-[#1c1a1a]
                        "
            >
              <div>
                <p
                  className="
                                    font-mono text-[10px]
                                    uppercase tracking-[0.2em]
                                    text-[#806c5b]
                                    dark:text-[#c7b4a1]
                                "
                >
                  Sokoon
                </p>

                <p
                  className="
                                    mt-1 font-logo text-lg
                                "
                >
                  Let the music flow.
                </p>
              </div>

              <span
                className="
                                font-mono text-[10px]
                                tracking-widest
                                opacity-50
                            "
              >
                {totalSongs} SONGS
              </span>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default Queue;
