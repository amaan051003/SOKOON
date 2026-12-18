import { useTheme } from "../../context/ThemeContext.jsx";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label={
        theme === "dark"
          ? "Switch to Daylight theme"
          : "Switch to After Hours theme"
      }
      className="size-4 cursor-pointer rounded-full bg-foreground/80
        transition duration-500 ease-in-out
        hover:scale-105 active:scale-95"
    />
  );
}
