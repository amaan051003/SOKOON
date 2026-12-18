import React from "react";
import { motion, useReducedMotion } from "framer-motion";

import {
  Heart,
  Shuffle,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Repeat,
  Repeat1,
  ListMusic,
  Volume2,
  VolumeX,
  Maximize2,
  Music2,
} from "lucide-react";

const easing = [0.22, 1, 0.36, 1];

// Format seconds into mm:ss
const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
};

const MusicPlayer = ({
  currentSong = null,

  isPlaying = false,
  isFavorite = false,
  isShuffle = false,
  isMuted = false,
  isQueueOpen = false,

  repeatMode = "off",

  currentTime = 0,
  duration,

  volume = 0.8,

  onTogglePlay,
  onPrevious,
  onNext,
  onToggleShuffle,
  onToggleRepeat,
  onToggleFavorite,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleQueue,
  onToggleFullscreen,
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Current song information
  const title = currentSong?.title || "Choose your music";

  const artist = currentSong?.artist;

  const artistName =
    typeof artist === "string"
      ? artist
      : artist?.artistName || artist?.name || "Unknown Artist";

  const artwork =
    currentSong?.coverImage ||
    artist?.profileImage ||
    artist?.coverImage ||
    null;

  const totalDuration = duration ?? currentSong?.duration ?? 0;

  const validDuration = Math.max(0, Number(totalDuration) || 0);

  const validCurrentTime = Math.min(
    Math.max(0, Number(currentTime) || 0),
    validDuration,
  );

  const progress =
    validDuration > 0 ? (validCurrentTime / validDuration) * 100 : 0;

  const normalizedVolume = Math.min(1, Math.max(0, Number(volume) || 0));

  const handleSeek = (event) => {
    onSeek?.(Number(event.target.value));
  };

  const handleVolumeChange = (event) => {
    onVolumeChange?.(Number(event.target.value));
  };

  const handlePlayPause = () => {
    if (!currentSong) return;
    onTogglePlay?.();
  };

  const handleRepeat = () => {
    onToggleRepeat?.();
  };

  const renderRepeatIcon = () => {
    return repeatMode === "one" ? <Repeat1 size={19} /> : <Repeat size={19} />;
  };

  const buttonBase = `
        flex items-center justify-center
        rounded-full
        transition-colors duration-300
        focus-visible:outline
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-[#e5c39f]
    `;

  const iconButton = `
        ${buttonBase}
        size-9
        text-[#e8d9c9]/80
        hover:bg-white/10
        hover:text-white
        disabled:cursor-not-allowed
        disabled:opacity-40
    `;

  return (
    <motion.footer
      initial={shouldReduceMotion ? false : { opacity: 0, y: 35 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.6,
        ease: easing,
      }}
      className="
                fixed bottom-3 left-3 right-3 z-30
                overflow-hidden
                rounded-[22px]
                border border-[#8b684c]/25
                bg-[#342114]
                px-4 py-3
                text-[#fffffc]
                shadow-[0_-8px_35px_rgba(40,24,14,0.15)]
                dark:border-[#60442f]/40
                dark:bg-[#171412]
                sm:px-6
                lg:rounded-[26px]
                lg:px-8 lg:py-3.5
            "
    >
      <div
        className="
                flex w-full flex-col
                gap-3
                md:grid
                md:grid-cols-[minmax(0,0.95fr)_minmax(280px,1.5fr)_minmax(0,0.85fr)]
                md:items-center
                md:gap-5
            "
      >
        {/* ================================= */}
        {/* CURRENT TRACK */}
        {/* ================================= */}

        <div
          className="
                    flex min-w-0 items-center
                    gap-3 sm:gap-4
                "
        >
          {/* Artwork */}
          <div
            className="
                        relative size-12 shrink-0
                        overflow-hidden rounded-xl
                        border border-white/10
                        bg-[#65442f]
                        sm:size-14
                    "
          >
            {artwork ? (
              <motion.img
                key={artwork}
                initial={
                  shouldReduceMotion ? false : { opacity: 0, scale: 1.06 }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  duration: 0.5,
                  ease: easing,
                }}
                src={artwork}
                alt={`${title} artwork`}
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
                                text-[#e8d9c9]
                            "
              >
                <Music2 size={23} strokeWidth={1.3} />
              </div>
            )}

            {/* Playing indicator */}
            {isPlaying && (
              <div
                className="
                                absolute bottom-1 right-1
                                flex items-end gap-[2px]
                                rounded-sm bg-black/50
                                px-1 py-1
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
                      duration: 0.75 + bar * 0.15,
                      repeat: shouldReduceMotion ? 0 : Infinity,
                      ease: "easeInOut",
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
            )}
          </div>

          {/* Track Details */}
          <div className="min-w-0 flex-1">
            <motion.p
              key={title}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.3,
                ease: easing,
              }}
              title={title}
              className="
                                truncate
                                font-logo
                                text-sm sm:text-base
                                leading-tight
                                text-[#fffaf2]
                            "
            >
              {title}
            </motion.p>

            <p
              title={artistName}
              className="
                                mt-1 truncate
                                font-mono
                                text-[10px] sm:text-xs
                                tracking-wide
                                text-[#d0bba7]/80
                            "
            >
              {artistName}
            </p>
          </div>

          {/* Favourite */}
          <motion.button
            type="button"
            onClick={onToggleFavorite}
            disabled={!currentSong || !onToggleFavorite}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.8 }}
            aria-label={
              isFavorite ? "Remove from liked songs" : "Add to liked songs"
            }
            aria-pressed={isFavorite}
            className="
                            grid size-9 shrink-0
                            place-items-center
                            rounded-full
                            text-[#e8d9c9]
                            transition-colors duration-300
                            hover:bg-white/10
                            hover:text-[#e6a17e]
                            disabled:opacity-40
                        "
          >
            <motion.span
              animate={{
                scale: isFavorite ? [1, 1.2, 1] : 1,
              }}
              transition={{
                duration: 0.35,
                ease: easing,
              }}
            >
              <Heart
                size={21}
                strokeWidth={1.5}
                fill={isFavorite ? "currentColor" : "none"}
                className={isFavorite ? "text-[#e6a17e]" : ""}
              />
            </motion.span>
          </motion.button>
        </div>

        {/* ================================= */}
        {/* CENTER PLAYBACK CONTROLS */}
        {/* ================================= */}

        <div
          className="
                    flex min-w-0 flex-col
                    items-center gap-2
                "
        >
          {/* Main Controls */}
          <div
            className="
                        flex items-center
                        justify-center gap-3 sm:gap-5
                    "
          >
            {/* Shuffle */}
            <motion.button
              type="button"
              onClick={onToggleShuffle}
              disabled={!onToggleShuffle}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
              aria-label="Toggle shuffle"
              aria-pressed={isShuffle}
              className={`
                                ${iconButton}
                                ${isShuffle ? "text-[#e8b98e]" : ""}
                            `}
            >
              <Shuffle size={18} />
            </motion.button>

            {/* Previous */}
            <motion.button
              type="button"
              onClick={onPrevious}
              disabled={!onPrevious || !currentSong}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
              aria-label="Previous track"
              className={iconButton}
            >
              <SkipBack size={20} fill="currentColor" />
            </motion.button>

            {/* Play / Pause */}
            <motion.button
              type="button"
              onClick={handlePlayPause}
              disabled={!currentSong || !onTogglePlay}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              transition={{
                duration: 0.25,
                ease: easing,
              }}
              aria-label={isPlaying ? "Pause music" : "Play music"}
              className="
                                grid size-11 shrink-0
                                place-items-center
                                rounded-full
                                bg-[#f0e7dc]
                                text-[#342114]
                                shadow-sm
                                transition-colors duration-300
                                hover:bg-white
                                disabled:cursor-not-allowed
                                disabled:opacity-40
                                sm:size-12
                            "
            >
              {isPlaying ? (
                <Pause size={21} fill="currentColor" />
              ) : (
                <Play size={21} fill="currentColor" className="ml-0.5" />
              )}
            </motion.button>

            {/* Next */}
            <motion.button
              type="button"
              onClick={onNext}
              disabled={!onNext || !currentSong}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
              aria-label="Next track"
              className={iconButton}
            >
              <SkipForward size={20} fill="currentColor" />
            </motion.button>

            {/* Repeat */}
            <motion.button
              type="button"
              onClick={handleRepeat}
              disabled={!onToggleRepeat}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
              aria-label={`Repeat mode: ${repeatMode}`}
              aria-pressed={repeatMode !== "off"}
              className={`
                                ${iconButton}
                                ${repeatMode !== "off" ? "text-[#e8b98e]" : ""}
                            `}
            >
              {renderRepeatIcon()}
            </motion.button>
          </div>

          {/* Progress */}
          <div
            className="
                        flex w-full min-w-0
                        items-center gap-2 sm:gap-3
                    "
          >
            <span
              className="
                            min-w-[34px]
                            text-right font-mono
                            text-[10px] sm:text-xs
                            tabular-nums
                            text-[#e8d9c9]/85
                        "
            >
              {formatTime(validCurrentTime)}
            </span>

            <input
              type="range"
              min="0"
              max={validDuration || 100}
              step="1"
              value={validDuration ? validCurrentTime : 0}
              onChange={handleSeek}
              disabled={!currentSong || validDuration <= 0 || !onSeek}
              aria-label="Playback progress"
              aria-valuetext={`${formatTime(validCurrentTime)} of ${formatTime(validDuration)}`}
              className="
                                h-1.5 w-full min-w-0
                                cursor-pointer
                                appearance-none
                                rounded-full
                                bg-[#a89583]/40
                                accent-[#f0cba4]
                                disabled:cursor-not-allowed
                            "
              style={{
                background: `linear-gradient(to right, #ead1b4 ${progress}%, rgba(216,197,177,0.38) ${progress}%)`,
              }}
            />

            <span
              className="
                            min-w-[34px]
                            font-mono text-[10px] sm:text-xs
                            tabular-nums
                            text-[#e8d9c9]/85
                        "
            >
              {formatTime(validDuration)}
            </span>
          </div>
        </div>

        {/* ================================= */}
        {/* RIGHT SIDE CONTROLS */}
        {/* ================================= */}

        <div
          className="
                    flex items-center justify-end
                    gap-2 sm:gap-3 md:gap-4
                    border-t border-white/10
                    pt-2 md:border-t-0 md:pt-0
                "
        >
          {/* Queue */}
          <motion.button
            type="button"
            onClick={onToggleQueue}
            disabled={!onToggleQueue}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
            aria-label="Toggle queue"
            aria-pressed={isQueueOpen}
            className={`
                            ${iconButton}
                            ${isQueueOpen ? "text-[#e8b98e]" : ""}
                        `}
          >
            <ListMusic size={21} strokeWidth={1.5} />
          </motion.button>

          {/* Volume */}
          <div
            className="
                        flex min-w-0
                        flex-1 max-w-[190px]
                        items-center gap-2
                    "
          >
            <button
              type="button"
              onClick={onToggleMute}
              disabled={!onToggleMute}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="
                                grid size-9 shrink-0
                                place-items-center
                                rounded-full
                                text-[#e8d9c9]/85
                                transition-colors duration-300
                                hover:bg-white/10
                                hover:text-white
                                disabled:opacity-40
                            "
            >
              {isMuted || normalizedVolume === 0 ? (
                <VolumeX size={20} />
              ) : (
                <Volume2 size={20} />
              )}
            </button>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : normalizedVolume}
              onChange={handleVolumeChange}
              disabled={!onVolumeChange}
              aria-label="Volume"
              className="
                                h-1.5 w-full
                                cursor-pointer
                                appearance-none
                                rounded-full
                                bg-[#a89583]/40
                                accent-[#f0cba4]
                                disabled:cursor-not-allowed
                            "
              style={{
                background: `linear-gradient(to right, #ead1b4 ${(isMuted ? 0 : normalizedVolume) * 100}%, rgba(216,197,177,0.38) ${(isMuted ? 0 : normalizedVolume) * 100}%)`,
              }}
            />
          </div>

          {/* Fullscreen */}
          <motion.button
            type="button"
            onClick={onToggleFullscreen}
            disabled={!onToggleFullscreen}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
            aria-label="Toggle fullscreen player"
            className={iconButton}
          >
            <Maximize2 size={19} />
          </motion.button>
        </div>
      </div>
    </motion.footer>
  );
};

export default MusicPlayer;
