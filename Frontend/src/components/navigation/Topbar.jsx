import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  X,
} from "lucide-react";

const easing = [0.22, 1, 0.36, 1];

const TopBar = ({
  user = {},

  onMenuClick,

  searchValue,
  onSearchChange,
  onSearchSubmit,

  onNotificationClick,
  notificationCount = 0,
  hasNotifications = false,

  onProfileClick,
  onSettingsClick,
  onLogout,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const [localSearch, setLocalSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  // Controlled or uncontrolled search
  const isControlled = searchValue !== undefined;

  const currentSearch = isControlled ? searchValue : localSearch;

  // User information
  const displayName =
    user.artistName || user.username || user.name || "Your Account";

  const profileImage = user.profileImage || user.avatar || user.profilePicture;

  // Profile dropdown items
  const menuItems = [
    {
      label: "My Profile",
      icon: UserRound,
      action: onProfileClick,
    },
    {
      label: "Settings",
      icon: Settings,
      action: onSettingsClick,
    },
    {
      label: "Sign Out",
      icon: LogOut,
      action: onLogout,
      danger: true,
    },
  ].filter((item) => typeof item.action === "function");

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!profileOpen) return;

    const handlePointerDown = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  // Search input
  const handleSearchChange = (event) => {
    const value = event.target.value;

    if (!isControlled) {
      setLocalSearch(value);
    }

    onSearchChange?.(value);
  };

  const handleClearSearch = () => {
    if (!isControlled) {
      setLocalSearch("");
    }

    onSearchChange?.("");
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    onSearchSubmit?.(currentSearch.trim());
  };

  // Profile menu actions
  const handleMenuAction = (action) => {
    setProfileOpen(false);
    action?.();
  };

  return (
    <motion.header
      initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.5,
        ease: easing,
      }}
      className="
                relative z-30 grid w-full
                grid-cols-[minmax(0,1fr)_auto]
                items-center
                gap-x-3 gap-y-4

                bg-background
                px-5 sm:px-8 lg:px-10
                py-3
                text-foreground

                lg:grid-cols-[minmax(0,1fr)_minmax(280px,520px)_minmax(0,1fr)]
                lg:gap-x-8
            "
    >
      {/* ================================= */}
      {/* BRANDING */}
      {/* ================================= */}

      <div
        className="
                    col-start-1 row-start-1
                    flex shrink-0 items-center
                    gap-3 sm:gap-4 lg:gap-7
                "
      >
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="
                        grid size-10 shrink-0 place-items-center
                        rounded-full text-foreground/80
                        transition-colors duration-300
                        hover:bg-foreground/5 hover:text-foreground
                        focus-visible:outline focus-visible:outline-2
                        focus-visible:outline-offset-2 focus-visible:outline-foreground
                    "
          >
            <Menu size={21} strokeWidth={1.6} />
          </button>
        )}

        <Link
          to="/home"
          aria-label="Sokoon Home"
          className="
                        flex shrink-0 flex-col
                        justify-center no-underline
                    "
        >
          <span
            className="
                        font-logo
                        text-3xl sm:text-4xl
                        font-medium
                        leading-none
                        tracking-tight
                    "
          >
            Sokoon.
          </span>

          <span
            className="
                        mt-2
                        font-mono
                        text-[9px] sm:text-[10px]
                        uppercase
                        tracking-[0.22em]
                        text-foreground/70
                    "
          >
            A Space For Music
          </span>
        </Link>

        {/* Vertical Divider */}
        <span
          className="
                    hidden lg:block
                    h-12 w-px shrink-0
                    bg-foreground/20
                "
        />
      </div>

      {/* ================================= */}
      {/* SEARCH BAR */}
      {/* ================================= */}

      <form
        onSubmit={handleSearchSubmit}
        role="search"
        className="
                    group
                    col-span-2 row-start-2
                    flex h-[48px] w-full min-w-0
                    max-w-full
                    items-center gap-4
                    justify-self-center

                    rounded-full
                    border border-foreground/20
                    bg-transparent
                    px-4 sm:px-5

                    transition-all duration-300
                    hover:border-foreground/40

                    focus-within:border-[#9b6847]
                    focus-within:shadow-[0_0_0_3px_rgba(155,104,71,0.08)]

                    lg:col-span-1
                    lg:col-start-2
                    lg:row-start-1
                    lg:w-full
                    lg:max-w-[520px]
                "
      >
        <Search
          size={21}
          strokeWidth={1.6}
          className="
                        shrink-0
                        text-foreground/80
                        transition-transform duration-300
                        group-focus-within:scale-110
                    "
        />

        <input
          type="text"
          value={currentSearch}
          onChange={handleSearchChange}
          placeholder="Search songs, artists, albums..."
          aria-label="Search songs, artists and albums"
          className="
                        h-full w-full min-w-0
                        bg-transparent
                        font-logo
                        text-sm sm:text-base
                        text-foreground
                        placeholder:text-foreground/50
                        outline-none
                    "
        />

        {/* Single custom clear button */}
        <AnimatePresence>
          {currentSearch && (
            <motion.button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.7 }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 0.7,
              }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.2,
              }}
              className="
                                grid shrink-0
                                size-7 place-items-center
                                rounded-full
                                text-foreground/50
                                transition-colors duration-200
                                hover:bg-foreground/10
                                hover:text-foreground
                            "
            >
              <X size={16} />
            </motion.button>
          )}
        </AnimatePresence>
      </form>

      {/* ================================= */}
      {/* RIGHT ACTIONS */}
      {/* ================================= */}

      <div
        className="
                    col-start-2 row-start-1
                    ml-auto flex shrink-0
                    items-center gap-4 sm:gap-6

                    lg:col-start-3
                    lg:row-start-1
                "
      >
        {/* Notifications */}
        <motion.button
          type="button"
          onClick={onNotificationClick}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
          aria-label={
            notificationCount > 0
              ? `${notificationCount} notifications`
              : "Notifications"
          }
          className="
                        relative grid size-10
                        shrink-0 place-items-center
                        rounded-full

                        transition-colors duration-300
                        hover:bg-foreground/5
                    "
        >
          <Bell size={23} strokeWidth={1.6} />

          {(hasNotifications || notificationCount > 0) && (
            <span
              className="
                            absolute right-[7px] top-[6px]
                            size-2.5 rounded-full
                            border-2 border-background
                            bg-[#9b4d2f]
                        "
            />
          )}

          {notificationCount > 0 && (
            <span
              className="
                            absolute -right-1 -top-1
                            grid size-4 place-items-center
                            rounded-full
                            bg-[#9b4d2f]
                            font-mono text-[9px]
                            text-white
                        "
            >
              {notificationCount > 9 ? "9+" : notificationCount}
            </span>
          )}
        </motion.button>

        {/* Vertical Divider */}
        <span
          className="
                    hidden sm:block
                    h-9 w-px
                    bg-foreground/20
                "
        />

        {/* ================================= */}
        {/* PROFILE */}
        {/* ================================= */}

        <div className="relative shrink-0" ref={profileRef}>
          <motion.button
            type="button"
            onClick={() => {
              setProfileOpen((previous) => !previous);
            }}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            aria-haspopup="true"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
            className="
                            flex items-center gap-2
                            rounded-full p-1
                            transition-colors duration-300
                            hover:bg-foreground/5
                        "
          >
            {/* Avatar */}
            <span
              className="
                            grid size-11 shrink-0
                            place-items-center
                            overflow-hidden
                            rounded-full
                            border border-foreground/15
                            bg-[#d5c2aa]
                            dark:bg-[#493326]
                        "
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={`${displayName} avatar`}
                  className="
                                        h-full w-full
                                        object-cover
                                    "
                />
              ) : (
                <span
                  className="
                                    font-logo text-xl
                                    text-[#573824]
                                    dark:text-[#e6d3bf]
                                "
                >
                  {displayName.charAt(0).toUpperCase()}
                </span>
              )}
            </span>

            {/* Dropdown Arrow */}
            <motion.span
              animate={{
                rotate: profileOpen ? 180 : 0,
              }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.3,
                ease: easing,
              }}
              className="hidden sm:block"
            >
              <ChevronDown size={17} strokeWidth={1.6} />
            </motion.span>
          </motion.button>

          {/* ================================= */}
          {/* PROFILE DROPDOWN */}
          {/* ================================= */}

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={
                  shouldReduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 10,
                        scale: 0.96,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  y: 8,
                  scale: 0.97,
                }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.25,
                  ease: easing,
                }}
                role="menu"
                className="
                                    absolute right-0 top-full z-50
                                    mt-4 w-56
                                    overflow-hidden
                                    rounded-2xl
                                    border border-foreground/15
                                    bg-background
                                    p-2

                                    shadow-[0_15px_40px_rgba(45,30,20,0.14)]
                                "
              >
                {/* User Details */}
                <div
                  className="
                                    border-b border-foreground/10
                                    px-3 py-3
                                "
                >
                  <p
                    className="
                                        truncate
                                        font-logo text-lg
                                        text-foreground
                                    "
                  >
                    {displayName}
                  </p>

                  <p
                    className="
                                        mt-1
                                        font-mono text-[10px]
                                        uppercase tracking-wider
                                        text-foreground/50
                                    "
                  >
                    A Space For Music
                  </p>
                </div>

                {/* Menu Items */}
                <div
                  className="
                                    mt-2 flex flex-col gap-1
                                "
                >
                  {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.label}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          handleMenuAction(item.action);
                        }}
                        className={`
                                                    flex w-full
                                                    items-center gap-3
                                                    rounded-xl px-3 py-2.5
                                                    text-left text-sm
                                                    transition-colors duration-200
                                                    hover:bg-foreground/5

                                                    ${
                                                      item.danger
                                                        ? "text-[#a34c36]"
                                                        : "text-foreground"
                                                    }
                                                `}
                      >
                        <Icon size={17} strokeWidth={1.5} />

                        <span
                          className="
                                                    font-mono text-xs
                                                "
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  );
};

export default TopBar;
