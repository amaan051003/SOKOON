import React, { useState } from "react";
import { Sun, Moon, Search, Bell, Music2 } from "lucide-react";

import TopBar from "../components/navigation/Topbar";

const Test = () => {
  const [isDark, setIsDark] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");

  // Mock user data
  const currentUser = {
    _id: "user-01",
    username: "Amaan",
    artistName: "Amaan",
    profileImage:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
  };

  // Search
  const handleSearch = (query) => {
    setMessage(
      query
        ? `Searching Sokoon for: "${query}"`
        : "Please enter something to search.",
    );
  };

  // Notifications
  const handleNotifications = () => {
    setMessage("Your notifications are opening.");
  };

  // Profile actions
  const handleProfile = () => {
    setMessage("Profile menu action clicked.");
  };

  const handleSettings = () => {
    setMessage("Settings menu action clicked.");
  };

  const handleLogout = () => {
    setMessage("Logout action clicked. (Test mode)");
  };

  return (
    <main
      className={`
                min-h-screen w-full
                transition-colors duration-500
                ${
                  isDark
                    ? "dark bg-[#1c1a1a] text-[#fffffc]"
                    : "bg-[#f0eee9] text-[#1c1a1a]"
                }
            `}
    >
      {/* TopBar */}
      <TopBar
        user={currentUser}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearch}
        notificationCount={2}
        onNotificationClick={handleNotifications}
        onProfileClick={handleProfile}
        onSettingsClick={handleSettings}
        onLogout={handleLogout}
      />

      {/* Test Canvas */}
      <section className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
        {/* Theme Toggle */}
        <div className="mb-16 flex justify-end">
          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            className="
                            inline-flex items-center gap-3
                            rounded-full border
                            border-current/20
                            px-5 py-3
                            font-mono text-xs
                            transition-all duration-300
                            hover:bg-black/5
                            dark:hover:bg-white/10
                        "
          >
            {isDark ? (
              <>
                <Sun size={17} />
                Daylight
              </>
            ) : (
              <>
                <Moon size={17} />
                After Hours
              </>
            )}
          </button>
        </div>

        {/* Heading */}
        <div>
          <p
            className="
                        font-mono text-xs uppercase
                        tracking-[0.3em]
                        text-[#a16b42]
                    "
          >
            Sokoon / Components
          </p>

          <h1
            className="
                        mt-5 font-logo
                        text-5xl leading-tight
                        sm:text-7xl
                    "
          >
            Every search begins
            <br />
            with a feeling.
          </h1>

          <p
            className="
                        mt-5 max-w-xl
                        font-mono text-sm
                        leading-7 opacity-60
                    "
          >
            Explore songs, discover artists and find the music that feels like
            home.
          </p>
        </div>

        {/* Search Result Feedback */}
        {message && (
          <div
            className="
                        mt-10 flex max-w-lg
                        items-center justify-between
                        gap-4 rounded-xl
                        border border-[#a16b42]/25
                        bg-[#a16b42]/10
                        px-5 py-4
                        font-mono text-xs
                    "
          >
            <span>{message}</span>

            <button
              type="button"
              onClick={() => setMessage("")}
              className="text-lg opacity-60 hover:opacity-100"
              aria-label="Clear feedback"
            >
              ×
            </button>
          </div>
        )}

        {/* Search Preview */}
        <div
          className="
                    mt-16 grid gap-5
                    sm:grid-cols-2 lg:grid-cols-3
                "
        >
          {[
            {
              icon: Search,
              title: "Search",
              description: "Test your search input and submit action.",
            },
            {
              icon: Bell,
              title: "Notifications",
              description: "Test notification indicator and click action.",
            },
            {
              icon: Music2,
              title: "Profile",
              description: "Open the animated profile dropdown.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="
                                    rounded-2xl
                                    border border-current/10
                                    p-6
                                    transition-colors duration-300
                                    hover:bg-black/[0.025]
                                    dark:hover:bg-white/[0.035]
                                "
              >
                <Icon size={25} strokeWidth={1.4} className="text-[#9b6847]" />

                <h2
                  className="
                                    mt-5 font-logo text-2xl
                                "
                >
                  {item.title}
                </h2>

                <p
                  className="
                                    mt-2 font-mono text-xs
                                    leading-6 opacity-60
                                "
                >
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <footer
          className="
                    mt-20 border-t border-current/15
                    pt-6 font-mono text-[10px]
                    uppercase tracking-[0.2em]
                    opacity-50
                "
        >
          Sokoon — A Space For Music
        </footer>
      </section>
    </main>
  );
};

export default Test;
