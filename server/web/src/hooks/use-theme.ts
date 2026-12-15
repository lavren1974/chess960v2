"use client";

import { useSyncExternalStore } from "react";

type Theme = "dark" | "lofi";
const themeEvent = "chess960-theme-change";

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "lofi";
}

function subscribe(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const sync = () => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("theme"); } catch { /* Storage may be disabled. */ }
    document.documentElement.dataset.theme = saved === "dark" || saved === "lofi" ? saved : media.matches ? "dark" : "lofi";
    callback();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === "theme" || event.key === null) sync();
  };
  window.addEventListener(themeEvent, callback);
  window.addEventListener("storage", onStorage);
  media.addEventListener("change", sync);
  sync();
  return () => {
    window.removeEventListener(themeEvent, callback);
    window.removeEventListener("storage", onStorage);
    media.removeEventListener("change", sync);
  };
}

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("theme", theme); } catch { /* Keep the theme for this page. */ }
  window.dispatchEvent(new Event(themeEvent));
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => "lofi" as Theme);
  return { theme, setTheme };
}
