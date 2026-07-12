"use client";

import { useCallback, useState } from "react";
import type { PlaylistData } from "@/types/playlist";

interface UsePlaylistState {
  data: PlaylistData | null;
  isLoading: boolean;
  error: string | null;
}

export function usePlaylist() {
  const [state, setState] = useState<UsePlaylistState>({
    data: null,
    isLoading: false,
    error: null,
  });

  const fetchPlaylist = useCallback(async (urlOrId: string) => {
    setState({ data: null, isLoading: true, error: null });
    try {
      const res = await fetch(`/api/playlist?url=${encodeURIComponent(urlOrId)}`);
      const json = await res.json();

      if (!res.ok) {
        setState({ data: null, isLoading: false, error: json.error ?? "Failed to load playlist." });
        return null;
      }

      setState({ data: json as PlaylistData, isLoading: false, error: null });
      return json as PlaylistData;
    } catch {
      setState({ data: null, isLoading: false, error: "Network error. Check your connection and try again." });
      return null;
    }
  }, []);

  const reset = useCallback(() => setState({ data: null, isLoading: false, error: null }), []);

  return { ...state, fetchPlaylist, reset };
}
