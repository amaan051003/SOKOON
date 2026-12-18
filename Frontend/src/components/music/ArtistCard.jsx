import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import {
  Heart,
  Play,
  Pause,
  MoreHorizontal,
  Music2,
  BadgeCheck,
} from "lucide-react";

const easing = [0.22, 1, 0.36, 1];

const ArtistCard = ({
  artist = {},
  onViewArtist,
  onPlay,
  onToggleFollow,
  onMore,

  isFollowing,
  isPlaying = false,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const [localFollowing, setLocalFollowing] = useState(false);

  // Artist information
  const displayName = artist.artistName || artist.name || "Unknown Artist";

  const profileImage = artist.profileImage;

  const displayGenre =
    artist.profession ||
    artist.category ||
    (Array.isArray(artist.genres)
      ? artist.genres.join(" · ")
      : artist.genres) ||
    artist.genre ||
    "Indian Music Artist";

  const isVerified = artist.isVerified || false;

  // Controlled or local follow state
  const isControlled = typeof isFollowing === "boolean";

  const following = isControlled ? isFollowing : localFollowing;

  // Follow / Unfollow
  const handleFollow = (event) => {
    event.stopPropagation();

    const nextFollowing = !following;

    if (!isControlled) {
      setLocalFollowing(nextFollowing);
    }

    onToggleFollow?.(artist, nextFollowing);
  };

  // Artist profile
  const handleViewArtist = () => {
    onViewArtist?.(artist);
  };

  // Play artist music
  const handlePlay = (event) => {
    event.stopPropagation();
    onPlay?.(artist);
  };

  // More options
  const handleMore = (event) => {
    event.stopPropagation();
    onMore?.(artist);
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
                group relative w-full min-w-0
                overflow-hidden rounded-[18px]
                border border-[#cbb69f]/50
                bg-[#f0e6d9]/70
                p-1.5 sm:p-2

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
      {/* Artist Artwork */}
      <div
        className="
                relative aspect-[16/9]
                w-full overflow-hidden
                rounded-[13px]
                bg-[#d5c2aa]
            "
      >
        {profileImage ? (
          <motion.img
            src={profileImage}
            alt={`${displayName} portrait`}
            loading="lazy"
            whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
            transition={{
              duration: 0.8,
              ease: easing,
            }}
            className="
                            h-full w-full object-cover
                        "
          />
        ) : (
          <div
            className="
                        flex h-full w-full
                        items-center justify-center
                        bg-gradient-to-br
                        from-[#9a7655] to-[#382318]
                        text-[#f0eee9]
                    "
          >
            <Music2 size={42} strokeWidth={1} />
          </div>
        )}

        {/* Artwork Overlay */}
        <div
          className="
                    pointer-events-none absolute inset-0
                    bg-gradient-to-t
                    from-black/35 via-transparent to-black/10
                    opacity-60
                    transition-opacity duration-500
                    group-hover:opacity-100
                "
        />

        {/* Artist Actions - Top Right */}
        {(onToggleFollow || onMore) && (
          <div
            className="
                        absolute right-3 top-3
                        flex items-center gap-2

                        opacity-100
                        md:opacity-0
                        md:group-hover:opacity-100
                        md:group-focus-within:opacity-100

                        transition-opacity duration-300
                    "
          >
            {/* Follow Artist */}
            {onToggleFollow && (
              <motion.button
                type="button"
                onClick={handleFollow}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.82 }}
                transition={{
                  duration: 0.25,
                  ease: easing,
                }}
                aria-label={
                  following
                    ? `Unfollow ${displayName}`
                    : `Follow ${displayName}`
                }
                aria-pressed={following}
                className="
                                    flex items-center justify-center
                                    rounded-full
                                    bg-black/40
                                    p-2 text-white
                                    backdrop-blur-md
                                    transition-colors duration-300
                                    hover:bg-black/65
                                "
              >
                <motion.span
                  animate={{
                    scale: following ? [1, 1.2, 1] : 1,
                  }}
                  transition={{
                    duration: 0.35,
                    ease: easing,
                  }}
                >
                  <Heart
                    size={16}
                    strokeWidth={1.7}
                    fill={following ? "currentColor" : "none"}
                    className={following ? "text-[#e6a17e]" : ""}
                  />
                </motion.span>
              </motion.button>
            )}

            {/* More Options */}
            {onMore && (
              <motion.button
                type="button"
                onClick={handleMore}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.85 }}
                aria-label="More artist options"
                className="
                                    rounded-full
                                    bg-black/40
                                    p-2 text-white
                                    backdrop-blur-md
                                    transition-colors duration-300
                                    hover:bg-black/65
                                "
              >
                <MoreHorizontal size={17} />
              </motion.button>
            )}
          </div>
        )}

        {/* Playing Indicator */}
        {isPlaying && (
          <div
            className="
                        absolute bottom-3 left-3
                        flex items-end gap-[3px]
                        rounded-lg bg-black/45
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
                                    origin-bottom rounded-full
                                    bg-[#f0d2ac]
                                "
              />
            ))}
          </div>
        )}
      </div>

      {/* Artist Details */}
      <div
        className="
                flex min-w-0 items-center
                justify-between gap-2
                px-2 pb-2 pt-3
            "
      >
        <div className="min-w-0 flex-1">
          {/* Artist Name */}
          <button
            type="button"
            onClick={handleViewArtist}
            disabled={!onViewArtist}
            className="
                            block max-w-full truncate
                            text-left
                            font-logo text-lg sm:text-xl
                            leading-tight
                            text-[#251a14]
                            transition-colors duration-300
                            hover:text-[#986344]
                            disabled:cursor-default

                            dark:text-[#fffffc]
                            dark:hover:text-[#d5a77b]
                        "
          >
            {displayName}
          </button>

          {/* Genre / Artist Category */}
          <div
            className="
                        mt-1 flex min-w-0
                        items-center gap-2
                    "
          >
            <p
              className="
                            truncate
                            font-mono text-[10px] sm:text-xs
                            uppercase tracking-[0.09em]
                            text-[#806c5b]
                            dark:text-[#c7b4a1]
                        "
            >
              {displayGenre}
            </p>

            {isVerified && (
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

        {/* Quick Play Button */}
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
            isPlaying ? `Pause ${displayName}` : `Play ${displayName}`
          }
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

export default ArtistCard;
