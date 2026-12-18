import React from "react";
import { motion, useReducedMotion } from "framer-motion";

import {
  Shuffle,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Repeat,
  Repeat1,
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

const PlayerControls = ({
  currentSong = null,

  isPlaying = false,
  isShuffle = false,
  repeatMode = "off",

  currentTime = 0,
  duration = 0,

  onTogglePlay,
  onPrevious,
  onNext,
  onToggleShuffle,
  onToggleRepeat,
  onSeek,
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Validate playback values
  const totalDuration = Math.max(0, Number(duration) || 0);

  const playbackTime = Math.min(
    Math.max(0, Number(currentTime) || 0),
    totalDuration,
  );

  const progress = totalDuration > 0 ? (playbackTime / totalDuration) * 100 : 0;

  const hasSong = Boolean(currentSong);

  // Repeat state
  const repeatLabel =
    {
      off: "Repeat off",
      all: "Repeat all",
      one: "Repeat one",
    }[repeatMode] || "Repeat off";

  const renderRepeatIcon = () => {
    return repeatMode === "one" ? <Repeat1 size={19} /> : <Repeat size={19} />;
  };

  // Playback actions
  const handlePlayPause = () => {
    if (!hasSong) return;
    onTogglePlay?.();
  };

  const handleSeek = (event) => {
    if (!hasSong || totalDuration <= 0) return;

    onSeek?.(Number(event.target.value));
  };

  // Shared button animation
  const buttonAnimation = {
    whileHover: shouldReduceMotion ? undefined : { scale: 1.1 },

    whileTap: shouldReduceMotion ? undefined : { scale: 0.88 },

    transition: {
      duration: 0.25,
      ease: easing,
    },
  };

  const controlButton = `
        grid size-9 shrink-0
        place-items-center
        rounded-full

        text-[#e8d9c9]/80
        transition-colors duration-300

        hover:bg-white/10
        hover:text-white

        disabled:cursor-not-allowed
        disabled:opacity-35

        focus-visible:outline
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-[#e5c39f]
    `;

  return (
    <div
      className="
            flex w-full min-w-0
            flex-col items-center
            gap-2
        "
    >
      {/* ================================= */}
      {/* PLAYBACK BUTTONS */}
      {/* ================================= */}

      <div
        className="
                flex items-center
                justify-center
                gap-3 sm:gap-5
            "
      >
        {/* Shuffle */}
        <motion.button
          type="button"
          onClick={onToggleShuffle}
          disabled={!hasSong || !onToggleShuffle}
          {...buttonAnimation}
          aria-label="Toggle shuffle"
          aria-pressed={isShuffle}
          className={`
                        ${controlButton}
                        ${isShuffle ? "text-[#e8b98e]" : ""}
                    `}
        >
          <Shuffle size={18} strokeWidth={1.7} />
        </motion.button>

        {/* Previous */}
        <motion.button
          type="button"
          onClick={onPrevious}
          disabled={!hasSong || !onPrevious}
          {...buttonAnimation}
          aria-label="Previous track"
          className={controlButton}
        >
          <SkipBack size={20} fill="currentColor" strokeWidth={1.5} />
        </motion.button>

        {/* Play / Pause */}
        <motion.button
          type="button"
          onClick={handlePlayPause}
          disabled={!hasSong || !onTogglePlay}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
          transition={{
            duration: 0.25,
            ease: easing,
          }}
          aria-label={isPlaying ? "Pause music" : "Play music"}
          aria-pressed={isPlaying}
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
          disabled={!hasSong || !onNext}
          {...buttonAnimation}
          aria-label="Next track"
          className={controlButton}
        >
          <SkipForward size={20} fill="currentColor" strokeWidth={1.5} />
        </motion.button>

        {/* Repeat */}
        <motion.button
          type="button"
          onClick={onToggleRepeat}
          disabled={!hasSong || !onToggleRepeat}
          {...buttonAnimation}
          aria-label={repeatLabel}
          aria-pressed={repeatMode !== "off"}
          className={`
                        ${controlButton}
                        ${repeatMode !== "off" ? "text-[#e8b98e]" : ""}
                    `}
        >
          {renderRepeatIcon()}
        </motion.button>
      </div>

      {/* ================================= */}
      {/* PROGRESS BAR */}
      {/* ================================= */}

      <div
        className="
                flex w-full min-w-0
                items-center
                gap-2 sm:gap-3
            "
      >
        {/* Current Time */}
        <span
          className="
                    min-w-[34px]
                    text-right

                    font-mono text-[10px]
                    tabular-nums
                    text-[#e8d9c9]/85
                    sm:text-xs
                "
        >
          {formatTime(playbackTime)}
        </span>

        {/* Seek Slider */}
        <input
          type="range"
          min="0"
          max={totalDuration || 100}
          step="1"
          value={totalDuration ? playbackTime : 0}
          onChange={handleSeek}
          disabled={!hasSong || totalDuration <= 0 || !onSeek}
          aria-label="Playback progress"
          aria-valuetext={`
                        ${formatTime(playbackTime)}
                        of ${formatTime(totalDuration)}
                    `}
          className="
                        h-1.5 w-full min-w-0
                        cursor-pointer

                        appearance-none
                        rounded-full
                        bg-[#a89583]/40

                        accent-[#f0cba4]

                        disabled:cursor-not-allowed

                        [&::-webkit-slider-thumb]:appearance-none
                        [&::-webkit-slider-thumb]:size-3
                        [&::-webkit-slider-thumb]:rounded-full
                        [&::-webkit-slider-thumb]:bg-[#f0cba4]

                        [&::-moz-range-thumb]:size-3
                        [&::-moz-range-thumb]:rounded-full
                        [&::-moz-range-thumb]:border-0
                        [&::-moz-range-thumb]:bg-[#f0cba4]
                    "
          style={{
            background: `
                            linear-gradient(
                                to right,
                                #ead1b4 ${progress}%,
                                rgba(216,197,177,0.38) ${progress}%
                            )
                        `,
          }}
        />

        {/* Total Duration */}
        <span
          className="
                    min-w-[34px]
                    font-mono text-[10px]
                    tabular-nums
                    text-[#e8d9c9]/85
                    sm:text-xs
                "
        >
          {formatTime(totalDuration)}
        </span>
      </div>
    </div>
  );
};

export default PlayerControls;
