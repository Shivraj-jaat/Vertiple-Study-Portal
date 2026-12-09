"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { MotionConfig } from "motion/react";

export const CORBEL_THEMES = ["light", "dark"];
export const CORBEL_PALETTES = [
  { id: "pastel", label: "Pastel", swatch: "#7db3ff" },
  { id: "mono", label: "Mono", swatch: "#525965" },
  { id: "ocean", label: "Ocean", swatch: "#0284c7" },
  { id: "sage", label: "Sage", swatch: "#1f7a5c" },
];

const THEME_STORAGE_KEY = "vertiple-cb-theme";
const PALETTE_STORAGE_KEY = "vertiple-cb-palette";
const THEME_EVENT = "vertiple-corbel-theme-change";

const DEFAULT_SNAPSHOT = "light|pastel";

const ThemeContext = createContext({
  theme: "light",
  palette: "pastel",
  setTheme: () => {},
  toggleTheme: () => {},
  setPalette: () => {},
});

function sanitizeTheme(value) {
  return value === "dark" ? "dark" : "light";
}

function sanitizePalette(value) {
  return ["pastel", "mono", "ocean", "sage"].includes(value)
    ? value
    : "pastel";
}

function readSnapshot() {
  if (typeof window === "undefined") return DEFAULT_SNAPSHOT;
  try {
    const savedTheme = sanitizeTheme(
      window.localStorage.getItem(THEME_STORAGE_KEY)
    );
    const savedPalette = sanitizePalette(
      window.localStorage.getItem(PALETTE_STORAGE_KEY)
    );
    return `${savedTheme}|${savedPalette}`;
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

function subscribeThemeStore(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(THEME_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(THEME_EVENT, handler);
  };
}

export function CorbelThemeProvider({ children }) {
  const snapshot = useSyncExternalStore(
    subscribeThemeStore,
    readSnapshot,
    () => DEFAULT_SNAPSHOT
  );

  const [theme, palette] = snapshot.split("|");

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-palette", palette);
  }, [theme, palette]);

  const setTheme = useCallback((nextTheme) => {
    const clean = sanitizeTheme(nextTheme);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, clean);
      } catch {
        // Ignore storage write restriction
      }
      document.documentElement.setAttribute("data-theme", clean);
      window.dispatchEvent(new Event(THEME_EVENT));
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const current = readSnapshot().split("|")[0];
    setTheme(current === "dark" ? "light" : "dark");
  }, [setTheme]);

  const setPalette = useCallback((nextPalette) => {
    const clean = sanitizePalette(nextPalette);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(PALETTE_STORAGE_KEY, clean);
      } catch {
        // Ignore storage write restriction
      }
      document.documentElement.setAttribute("data-palette", clean);
      window.dispatchEvent(new Event(THEME_EVENT));
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{ theme, palette, setTheme, toggleTheme, setPalette }}
    >
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeContext.Provider>
  );
}

export function useCorbelTheme() {
  return useContext(ThemeContext);
}
