import React from "react";
import { motion, useReducedMotion } from "framer-motion";

import { Play, Pause, MoreVertical, Music2, AudioLines } from "lucide-react";

const easing = [0.22, 1, 0.36, 1];

const PlaylistCard = ({ playlist = {}, onPlay, onMore, isPlaying = false }) => {
  const shouldReduceMotion = useReducedMotion();

  const {
    _id,
    id,
    title = "Untitled Playlist",
    name,
    description,
    category = "PERSONAL PLAYLIST",
    artwork,
    coverImage,
    songCount,
    tracks = [],
  } = playlist;

  const playlistId = _id || id;

  const displayTitle = title || name || "Untitled Playlist";

  const image = artwork || coverImage;

  const count = songCount ?? tracks.length;

  const displayCategory = category || description || "PERSONAL PLAYLIST";

  const handlePlay = (event) => {
    event.stopPropagation();
    onPlay?.(playlist);
  };

  const handleMore = (event) => {
    event.stopPropagation();
    onMore?.(playlist);
  };

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.2,
      }}
      whileHover={shouldReduceMotion ? undefined : { y: -5 }}
      transition={{
        duration: 0.5,
        ease: easing,
      }}
      className="
                group relative flex w-full min-w-0
                items-center gap-4 sm:gap-5
                overflow-hidden

                rounded-[20px]
                border border-[#cbb69f]/50
                bg-[#f0e6d9]/70

                p-3 sm:p-4

                text-[#251a14]

                transition-colors duration-300
                hover:border-[#a87956]/70
                hover:shadow-[0_16px_35px_rgba(75,45,25,0.13)]

                dark:border-[#73543d]/60
                dark:bg-[#2a211b]
                dark:text-[#fffffc]

                dark:hover:shadow-[0_16px_35px_rgba(0,0,0,0.3)]
            "
    >
      {/* ================================= */}
      {/* PLAYLIST ARTWORK */}
      {/* ================================= */}

      <div
        className="
                relative
                aspect-square
                w-[34%] max-w-[150px]
                min-w-[90px]
                shrink-0
                overflow-hidden
                rounded-[14px]
                bg-[#d5c2aa]
            "
      >
        {image ? (
          <motion.img
            src={image}
            alt={`${displayTitle} playlist artwork`}
            loading="lazy"
            decoding="async"
            whileHover={shouldReduceMotion ? undefined : { scale: 1.07 }}
            transition={{
              duration: 0.8,
              ease: easing,
            }}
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
                        bg-gradient-to-br
                        from-[#9a7655]
                        via-[#65442f]
                        to-[#382318]
                        text-[#f0eee9]
                    "
          >
            <Music2 size={38} strokeWidth={1} />
          </div>
        )}

        {/* Image Overlay */}
        <div
          className="
                    pointer-events-none
                    absolute inset-0
                    bg-gradient-to-t
                    from-black/30
                    via-transparent
                    to-transparent
                    opacity-60
                    transition-opacity duration-500
                    group-hover:opacity-100
                "
        />

        {/* Playing Indicator */}
        {isPlaying && (
          <div
            className="
                        absolute bottom-2 right-2
                        flex items-end gap-[3px]
                        rounded-lg
                        bg-black/50
                        px-2 py-1.5
                        backdrop-blur-sm
                    "
          >
            {[0, 1, 2, 3].map((bar) => (
              <motion.span
                key={bar}
                animate={
                  shouldReduceMotion
                    ? { scaleY: 0.7 }
                    : {
                        scaleY: [0.35, 1, 0.5, 0.85, 0.35],
                      }
                }
                transition={{
                  duration: 0.9 + bar * 0.12,
                  repeat: shouldReduceMotion ? 0 : Infinity,
                  ease: "easeInOut",
                  delay: bar * 0.1,
                }}
                className="
                                    h-4 w-[3px]
                                    origin-bottom
                                    rounded-full
                                    bg-[#f0d2ac]
                                "
              />
            ))}
          </div>
        )}
      </div>

      {/* ================================= */}
      {/* PLAYLIST INFORMATION */}
      {/* ================================= */}

      <div
        className="
                relative flex min-w-0
                flex-1 flex-col
                justify-center
                py-1
            "
      >
        {/* More Options */}
        {onMore && (
          <motion.button
            type="button"
            onClick={handleMore}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
            aria-label="More playlist options"
            className="
                            absolute right-0 top-0
                            grid size-8
                            place-items-center
                            rounded-full

                            text-[#573824]
                            transition-colors duration-300
                            hover:bg-[#d9c8b5]/60

                            dark:text-[#e5c6a5]
                            dark:hover:bg-white/10
                        "
          >
            <MoreVertical size={19} />
          </motion.button>
        )}

        {/* Playlist Title */}
        <h3
          title={displayTitle}
          className="
                        max-w-[85%]
                        truncate

                        font-logo
                        text-xl sm:text-2xl
                        leading-tight
                        tracking-tight

                        text-[#251a14]
                        dark:text-[#fffffc]
                    "
        >
          {displayTitle}
        </h3>

        {/* Playlist Category */}
        <p
          className="
                    mt-2 truncate
                    font-mono
                    text-[10px] sm:text-xs
                    uppercase
                    tracking-[0.12em]

                    text-[#806c5b]
                    dark:text-[#c7b4a1]
                "
        >
          {displayCategory}
        </p>

        {/* Decorative Divider */}
        <div
          className="
                    mt-4
                    h-px w-full max-w-[220px]
                    bg-[#cbb69f]/70
                    dark:bg-[#73543d]/70
                "
        />

        {/* Playlist Bottom Row */}
        <div
          className="
                    mt-3
                    flex items-center
                    justify-between gap-2
                "
        >
          {/* Song Count */}
          <div
            className="
                        flex min-w-0
                        items-center gap-2
                        font-mono
                        text-[10px] sm:text-xs
                        uppercase tracking-wider
                        text-[#735a47]
                        dark:text-[#d0b99f]
                    "
          >
            <Music2 size={15} strokeWidth={1.6} className="shrink-0" />

            <span className="truncate">{count} Songs</span>
          </div>

          {/* Play / Pause */}
          <motion.button
            type="button"
            onClick={handlePlay}
            disabled={!onPlay}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.12 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
            transition={{
              duration: 0.25,
              ease: easing,
            }}
            aria-label={
              isPlaying ? `Pause ${displayTitle}` : `Play ${displayTitle}`
            }
            aria-pressed={isPlaying}
            className={`
                            grid size-10
                            shrink-0
                            place-items-center
                            rounded-full
                            border

                            transition-colors duration-300

                            disabled:cursor-not-allowed
                            disabled:opacity-40

                            ${
                              isPlaying
                                ? "border-[#573824] bg-[#573824] text-white dark:border-[#caa37c] dark:bg-[#caa37c] dark:text-[#1c1a1a]"
                                : "border-[#795638] text-[#573824] hover:bg-[#573824] hover:text-white dark:border-[#c09a75] dark:text-[#e5c6a5] dark:hover:bg-[#a16b42] dark:hover:text-white"
                            }
                        `}
          >
            {isPlaying ? (
              <Pause size={16} fill="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" className="ml-0.5" />
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
};

export default PlaylistCard;
