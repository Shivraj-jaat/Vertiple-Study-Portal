"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import { CORBEL_PALETTES, useCorbelTheme } from "@/context/ThemeContext";

export default function CorbelThemeControls({ compact = false }) {
  const { theme, palette, toggleTheme, setPalette } = useCorbelTheme();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const activePalette =
    CORBEL_PALETTES.find((p) => p.id === palette) || CORBEL_PALETTES[0];

  return (
    <div ref={wrapRef} className="relative flex items-center gap-1.5">
      {/* Light / Dark Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        }
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        className="cb-btn cb-btn-ghost h-10 w-10 shrink-0 rounded-full p-0 text-[var(--cb-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cb-primary)]"
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4 text-[var(--cb-warn)]" />
        ) : (
          <Moon className="h-4 w-4 text-[var(--cb-primary)]" />
        )}
      </button>

      {/* Palette Switcher Trigger + Popover */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Choose color palette"
        title={`Palette: ${activePalette.label}`}
        className={`cb-btn cb-btn-ghost h-10 shrink-0 gap-1.5 rounded-full text-xs text-[var(--cb-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cb-primary)] ${
          compact ? "w-10 px-0 sm:w-auto sm:px-2.5" : "px-3"
        }`}
      >
        <span
          className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/20"
          style={{ backgroundColor: activePalette.swatch }}
        />
        {!compact && (
          <span className="hidden sm:inline">{activePalette.label}</span>
        )}
        <Palette className={`h-3.5 w-3.5 text-[var(--cb-muted)] ${compact ? "hidden sm:inline" : ""}`} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Corbel Palettes"
          className="cb-pane-float absolute right-0 top-full z-50 mt-2 w-44 p-2"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-[var(--cb-muted)]">
            Color Palette
          </p>
          <div className="space-y-1">
            {CORBEL_PALETTES.map((item) => {
              const selected = palette === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    setPalette(item.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-[var(--cb-well)] text-[var(--cb-primary)]"
                      : "text-[var(--cb-text)] hover:bg-[var(--cb-well)]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full ring-1 ring-black/15"
                      style={{ backgroundColor: item.swatch }}
                    />
                    <span>{item.label}</span>
                  </span>
                  {selected && (
                    <Check className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
