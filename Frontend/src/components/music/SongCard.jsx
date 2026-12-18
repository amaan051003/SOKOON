import { motion, useReducedMotion } from "framer-motion";

import { Play, Pause, Music2, BadgeCheck, MoreHorizontal } from "lucide-react";

const easing = [0.22, 1, 0.36, 1];

const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const WAVE_BARS = [38, 68, 52, 86, 44, 94, 62, 78, 42, 88, 56, 72];

const SongCard = ({
  song = {},
  onPlay,
  onPause,
  onMore,
  isPlaying = false,
  variant = "card",
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Song information
  const {
    title = "Untitled Song",
    coverImage,
    artist,
    genre,
    duration,
    isVerified,
  } = song;

  // Artist information
  const artistName =
    typeof artist === "object" ? artist?.artistName || artist?.name : artist;

  const displayArtist = artistName || "Unknown Artist";

  // Artwork fallback
  const artwork =
    coverImage || (typeof artist === "object" ? artist?.profileImage : null);

  const verified =
    isVerified ?? (typeof artist === "object" && artist?.isVerified);

  // Playback action
  const handlePlayback = (event) => {
    event.stopPropagation();

    if (isPlaying) {
      if (onPause) {
        onPause(song);
      } else {
        onPlay?.(song);
      }
    } else {
      onPlay?.(song);
    }
  };

  const canPlay = typeof onPlay === "function";
  const canPause = typeof onPause === "function" || canPlay;

  const disabled = isPlaying ? !canPause : !canPlay;

  if (variant === "row") {
    return (
      <motion.article
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.35, ease: easing }}
        className={`
          group flex w-full min-w-0 items-center gap-3 sm:gap-5
          rounded-2xl border px-3 py-2.5 sm:px-4 sm:py-3
          transition-colors duration-300
          ${
            isPlaying
              ? "border-[#a87956]/70 bg-[#efe3d3]/85 dark:border-[#c99a6b]/55 dark:bg-[#2f241d]"
              : "border-[#cbb69f]/45 bg-[#f0e6d9]/55 hover:border-[#a87956]/60 hover:bg-[#f0e6d9]/85 dark:border-[#73543d]/45 dark:bg-[#251d18]/80 dark:hover:bg-[#2c221c]"
          }
        `}
      >
        {/* Cover Artwork */}
        <div className="relative size-12 sm:size-14 shrink-0 overflow-hidden rounded-xl bg-[#d5c2aa]">
          {artwork ? (
            <img
              src={artwork}
              alt={`${title} artwork`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#9a7655] via-[#65442f] to-[#382318] text-[#f0eee9]">
              <Music2 size={22} strokeWidth={1.3} />
            </div>
          )}
        </div>

        {/* Play / Pause Button */}
        <motion.button
          type="button"
          onClick={handlePlayback}
          disabled={disabled}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
          aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
          aria-pressed={isPlaying}
          className={`
            flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-full border
            transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50
            ${
              isPlaying
                ? "border-[#573824] bg-[#573824] text-white dark:border-[#caa37c] dark:bg-[#caa37c] dark:text-[#1c1a1a]"
                : "border-[#795638] text-[#573824] hover:bg-[#573824] hover:text-white dark:border-[#c09a75] dark:text-[#e5c6a5] dark:hover:bg-[#a16b42] dark:hover:text-white"
            }
          `}
        >
          {isPlaying ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Play size={15} fill="currentColor" className="ml-0.5" />
          )}
        </motion.button>

        {/* Title & Artist */}
        <div className="min-w-0 flex-1">
          <h3
            title={title}
            className="truncate font-logo text-base sm:text-lg leading-tight text-[#251a14] dark:text-[#fffffc]"
          >
            {title}
          </h3>
          <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
            <p
              title={displayArtist}
              className="truncate font-mono text-[11px] sm:text-xs text-[#806c5b] dark:text-[#c7b4a1]"
            >
              {displayArtist}
            </p>
            {verified && (
              <BadgeCheck
                size={13}
                className="shrink-0 text-[#a16b42] dark:text-[#d5a77b]"
                aria-label="Verified artist"
              />
            )}
          </div>
        </div>

        {/* Decorative Waveform */}
        <div
          aria-hidden="true"
          className="hidden md:flex h-7 items-center gap-[3px] px-3"
        >
          {WAVE_BARS.map((height, index) => (
            <span
              key={index}
              style={{ height: `${height}%` }}
              className={`w-[2.5px] rounded-full transition-colors duration-300 ${
                isPlaying
                  ? "bg-[#8a4a2b] dark:bg-[#d5a77b]"
                  : "bg-[#806c5b]/35 dark:bg-[#c7b4a1]/30"
              }`}
            />
          ))}
        </div>

        {/* Duration */}
        <span className="shrink-0 font-mono text-xs tabular-nums text-[#806c5b] dark:text-[#c7b4a1]">
          {formatDuration(duration)}
        </span>

        {/* Optional More Action */}
        {onMore && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onMore(song);
            }}
            aria-label={`More options for ${title}`}
            className="grid size-8 shrink-0 place-items-center rounded-full text-[#806c5b] transition-colors hover:bg-foreground/5 hover:text-foreground dark:text-[#c7b4a1]"
          >
            <MoreHorizontal size={17} />
          </button>
        )}
      </motion.article>
    );
  }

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
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
      transition={{
        duration: 0.45,
        ease: easing,
      }}
      className="
                group relative w-full min-w-0
                overflow-hidden
                rounded-[18px]
                border border-[#cbb69f]/50
                bg-[#f0e6d9]/70
                p-1.5 sm:p-2

                text-[#251a14]
                transition-colors duration-300

                hover:border-[#a87956]/70
                hover:shadow-[0_14px_30px_rgba(75,45,25,0.12)]

                dark:border-[#73543d]/60
                dark:bg-[#2a211b]
                dark:text-[#fffffc]
                dark:hover:shadow-[0_14px_30px_rgba(0,0,0,0.3)]
            "
    >
      {/* ================================= */}
      {/* SONG ARTWORK */}
      {/* ================================= */}

      <div
        className="
                relative aspect-[16/9]
                w-full overflow-hidden
                rounded-[13px]
                bg-[#d5c2aa]
            "
      >
        {artwork ? (
          <motion.img
            src={artwork}
            alt={`${title} artwork`}
            loading="lazy"
            decoding="async"
            whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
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
            <Music2 size={42} strokeWidth={1} />
          </div>
        )}

        {/* Artwork Overlay */}
        <div
          className="
                    pointer-events-none
                    absolute inset-0
                    bg-gradient-to-t
                    from-black/35
                    via-transparent
                    to-black/10
                    opacity-60
                    transition-opacity duration-500
                    group-hover:opacity-100
                "
        />

        {/* Playing Indicator */}
        {isPlaying && (
          <div
            className="
                        absolute right-3 top-3
                        flex items-end gap-[3px]
                        rounded-lg
                        bg-black/45
                        px-2.5 py-2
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

        {/* Genre Label */}
        {genre && (
          <span
            className="
                        absolute bottom-3 left-3
                        max-w-[75%] truncate
                        rounded-full
                        border border-white/30
                        bg-black/35
                        px-3 py-1
                        font-mono text-[9px]
                        uppercase tracking-wider
                        text-white
                        backdrop-blur-sm
                    "
          >
            {genre}
          </span>
        )}
      </div>

      {/* ================================= */}
      {/* SONG INFORMATION */}
      {/* ================================= */}

      <div
        className="
                flex min-w-0 items-center
                justify-between gap-2
                px-2 pb-2 pt-3
            "
      >
        <div className="min-w-0 flex-1">
          {/* Song Title */}
          <h3
            title={title}
            className="
                            truncate
                            font-logo
                            text-lg sm:text-xl
                            leading-tight
                            text-[#251a14]
                            dark:text-[#fffffc]
                        "
          >
            {title}
          </h3>

          {/* Artist Name */}
          <div
            className="
                        mt-1 flex min-w-0
                        items-center gap-1.5
                    "
          >
            <p
              title={displayArtist}
              className="
                                truncate
                                font-mono
                                text-[10px] sm:text-xs
                                tracking-[0.04em]
                                text-[#806c5b]
                                dark:text-[#c7b4a1]
                            "
            >
              {displayArtist}
            </p>

            {verified && (
              <BadgeCheck
                size={13}
                className="
                                    shrink-0
                                    text-[#a16b42]
                                    dark:text-[#d5a77b]
                                "
                aria-label="Verified artist"
              />
            )}
          </div>
        </div>

        {/* ================================= */}
        {/* PLAY / PAUSE BUTTON */}
        {/* ================================= */}

        <motion.button
          type="button"
          onClick={handlePlayback}
          disabled={disabled}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.12 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
          transition={{
            duration: 0.25,
            ease: easing,
          }}
          aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
          aria-pressed={isPlaying}
          className={`
                        flex size-9 shrink-0
                        items-center justify-center
                        rounded-full border
                        transition-colors duration-300
                        disabled:cursor-not-allowed
                        disabled:opacity-50

                        ${
                          isPlaying
                            ? "border-[#573824] bg-[#573824] text-white dark:border-[#caa37c] dark:bg-[#caa37c] dark:text-[#1c1a1a]"
                            : "border-[#795638] text-[#573824] hover:bg-[#573824] hover:text-white dark:border-[#c09a75] dark:text-[#e5c6a5] dark:hover:bg-[#a16b42] dark:hover:text-white"
                        }
                    `}
        >
          {isPlaying ? (
            <Pause size={15} fill="currentColor" />
          ) : (
            <Play size={15} fill="currentColor" className="ml-0.5" />
          )}
        </motion.button>
      </div>
    </motion.article>
  );
};

export default SongCard;
