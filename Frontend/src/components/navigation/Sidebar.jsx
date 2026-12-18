import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  Plus,
  Music,
  House,
  Compass,
  Search,
  Library,
  Heart,
} from "lucide-react";

// Optional asset: a missing file will not break the build.
const bg = Object.values(
  import.meta.glob("../../assets/images/sidebar.png", {
    eager: true,
    import: "default",
  }),
)[0];

const NAV = [
  { label: "Home", icon: House, to: "/home" },
  { label: "Explore", icon: Compass, to: "/explore" },
  { label: "Search", icon: Search, to: "/search" },
  { label: "Your Library", icon: Library, to: "/library" },
  { label: "Liked Songs", icon: Heart, to: "/liked-songs" },
];

// TEMPORARY MOCK DATA: pass real `playlists` to replace it.
const MOCK_PLAYLISTS = [
  { id: "retro-hindi", title: "Retro Hindi", songCount: 42 },
  { id: "late-night", title: "Late Night", songCount: 36 },
  { id: "travel-vibes", title: "Travel Vibes", songCount: 28 },
];

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current";
const hover = "transition-colors hover:bg-foreground/5";
const line = "border-[#d9cdbd] [.dark_&]:border-[#3b2e25]";
const row =
  "relative flex min-h-[44px] md:min-h-[38px] w-full items-center rounded-2xl px-4 font-mono text-[13px]";

export default function Sidebar({
  isOpen,
  onClose,
  playlists = MOCK_PLAYLISTS,
  onSelectPlaylist,
  onCreatePlaylist,
}) {
  const panel = useRef(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  const reduce = useReducedMotion();
  const transition = { duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] };

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") return closeRef.current();
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll(
        "a[href], button:not(:disabled)",
      );
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === panel.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [isOpen]);

  // Phones close after a choice; desktop stays open.
  const closeOnMobile = () => {
    if (window.matchMedia("(max-width: 767px)").matches) onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:bg-black/25"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transition}
        />
      )}
      {isOpen && (
        <motion.aside
          key="panel"
          ref={panel}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Sidebar"
          style={{ "--sb-image": bg ? `url("${bg}")` : "none" }}
          className="fixed left-0 top-0 z-50 flex h-[100dvh] w-[76vw] max-w-[256px] flex-col overflow-hidden rounded-r-[32px] bg-background bg-[image:var(--sb-image)] bg-cover bg-left-bottom bg-no-repeat text-foreground outline-none md:rounded-r-[40px]"
          initial={{ x: "-100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={transition}
        >
          {/* Dims the light paper image in After Hours */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-background/90 [.dark_&]:block"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className={`absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full ${hover} ${focus}`}
          >
            <X size={20} strokeWidth={1.5} />
          </button>

          <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-28 pt-6">
            <header className={`border-b px-3 pb-4 ${line}`}>
              <p className="font-logo text-3xl leading-none">Sokoon.</p>
              <p className="mt-2 font-mono text-[9px] tracking-[0.22em]">
                A SPACE FOR MUSIC
              </p>
            </header>

            <nav
              aria-label="Main"
              className={`space-y-0.5 border-b py-3 ${line}`}
            >
              {NAV.map(({ label, icon: Icon, to }) =>
                to ? (
                  <NavLink
                    key={label}
                    to={to}
                    end={to === "/"}
                    onClick={closeOnMobile}
                    className={({ isActive }) =>
                      `${row} ${focus} group ${isActive ? "text-[#fffaf2]" : hover}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId="sb-pill"
                            transition={{
                              duration: reduce ? 0 : 0.3,
                              ease: "easeOut",
                            }}
                            className="absolute inset-0 rounded-2xl bg-[#48220c] [.dark_&]:bg-[#76502f]"
                          />
                        )}
                        <span className="relative flex items-center gap-4 transition-transform motion-safe:group-hover:translate-x-0.5">
                          <Icon size={18} strokeWidth={1.5} />
                          {label}
                        </span>
                      </>
                    )}
                  </NavLink>
                ) : (
                  <button
                    key={label}
                    type="button"
                    disabled
                    className={`${row} gap-4 opacity-50`}
                  >
                    <Icon size={18} strokeWidth={1.5} />
                    {label}
                  </button>
                ),
              )}
            </nav>

            <section className="pt-3">
              <div className="flex items-center justify-between pl-3">
                <h2 className="font-mono text-[11px] tracking-[0.2em]">
                  PLAYLISTS
                </h2>
                <button
                  type="button"
                  onClick={onCreatePlaylist}
                  disabled={!onCreatePlaylist}
                  aria-label="Create playlist"
                  className={`grid h-11 w-11 place-items-center rounded-full disabled:opacity-40 ${focus}`}
                >
                  <Plus size={18} strokeWidth={1.5} />
                </button>
              </div>
              <ul>
                {playlists.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!onSelectPlaylist) return;
                        onSelectPlaylist(p);
                        closeOnMobile();
                      }}
                      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-1.5 text-left ${hover} ${focus}`}
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#d9cdbd] [.dark_&]:bg-[#3b2e25]">
                        {p.artwork ? (
                          <img
                            src={p.artwork}
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                          />
                        ) : (
                          <Music size={18} strokeWidth={1.5} />
                        )}
                      </span>
                      <span className="min-w-0 font-mono">
                        <span className="block truncate text-[13px]">
                          {p.title}
                        </span>
                        <span className="block text-[11px] text-[#6f5d50] [.dark_&]:text-[#bcae9c]">
                          {p.songCount} songs
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
