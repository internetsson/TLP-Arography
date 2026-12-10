import { useCallback, useEffect, useState } from "react";
import { propositionNumbers } from "@/data/book";
import { glossaryMap } from "@/data/glossary";
import type { ReadingState } from "@/types/book";

// Reading state lives in this browser only. The site is served as static files
// (GitHub Pages), so there is no server to sync bookmarks across devices.
const STORAGE_KEY = "tractatus.reading-state.v1";

const prefersDark =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;

const defaultState: ReadingState = {
  bookmarks: [],
  fontSize: 1,
  theme: prefersDark ? "dark" : "light",
  version: "pmc",
  parallel: false,
  lastProposition: "1",
  term: null,
};

function readLocalState(): ReadingState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved || typeof saved !== "object") return defaultState;
    return {
      fontSize: Math.min(1.25, Math.max(0.9, Number(saved.fontSize) || 1)),
      theme: saved.theme === "dark" ? "dark" : saved.theme === "light" ? "light" : defaultState.theme,
      version: ["german", "ogden", "pmc"].includes(saved.version) ? saved.version : "pmc",
      parallel: Boolean(saved.parallel),
      lastProposition: propositionNumbers.has(saved.lastProposition)
        ? saved.lastProposition
        : "1",
      bookmarks: Array.isArray(saved.bookmarks)
        ? saved.bookmarks.filter(
            (item: unknown) => typeof item === "string" && propositionNumbers.has(item),
          )
        : [],
      term: typeof saved.term === "string" && glossaryMap.has(saved.term) ? saved.term : null,
    };
  } catch {
    return defaultState;
  }
}

export function useReadingState() {
  const [state, setState] = useState<ReadingState>(readLocalState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Reading remains fully functional when browser storage is unavailable.
    }
  }, [state]);

  // The second argument is kept so callers can mark automatic updates.
  const update = useCallback((patch: Partial<ReadingState>, _userInitiated = true) => {
    void _userInitiated;
    setState((current) => ({ ...current, ...patch }));
  }, []);

  const toggleBookmark = useCallback((number: string) => {
    setState((current) => ({
      ...current,
      bookmarks: current.bookmarks.includes(number)
        ? current.bookmarks.filter((item) => item !== number)
        : [...current.bookmarks, number],
    }));
  }, []);

  return { state, update, toggleBookmark };
}
