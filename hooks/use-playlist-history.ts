"use client";

import { useCallback, useEffect, useState } from "react";
import type { AnalyzedPlaylistSummary } from "@/types/playlist";

const HISTORY_KEY = "ytpdc:history";
const BOOKMARKS_KEY = "ytpdc:bookmarks";
const MAX_HISTORY = 10;

function readList(key: string): AnalyzedPlaylistSummary[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as AnalyzedPlaylistSummary[]) : [];
  } catch {
    return [];
  }
}

function writeList(key: string, list: AnalyzedPlaylistSummary[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // localStorage unavailable (private mode, quota) — fail silently.
  }
}

export function usePlaylistHistory() {
  const [history, setHistory] = useState<AnalyzedPlaylistSummary[]>([]);
  const [bookmarks, setBookmarks] = useState<AnalyzedPlaylistSummary[]>([]);

  useEffect(() => {
    setHistory(readList(HISTORY_KEY));
    setBookmarks(readList(BOOKMARKS_KEY));
  }, []);

  const addToHistory = useCallback((summary: AnalyzedPlaylistSummary) => {
    setHistory((prev) => {
      const next = [summary, ...prev.filter((p) => p.playlistId !== summary.playlistId)].slice(
        0,
        MAX_HISTORY
      );
      writeList(HISTORY_KEY, next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    writeList(HISTORY_KEY, []);
  }, []);

  const toggleBookmark = useCallback((summary: AnalyzedPlaylistSummary) => {
    setBookmarks((prev) => {
      const exists = prev.some((p) => p.playlistId === summary.playlistId);
      const next = exists
        ? prev.filter((p) => p.playlistId !== summary.playlistId)
        : [summary, ...prev];
      writeList(BOOKMARKS_KEY, next);
      return next;
    });
  }, []);

  const isBookmarked = useCallback(
    (playlistId: string) => bookmarks.some((b) => b.playlistId === playlistId),
    [bookmarks]
  );

  return { history, bookmarks, addToHistory, clearHistory, toggleBookmark, isBookmarked };
}
