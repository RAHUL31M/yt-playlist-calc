"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PlaylistForm } from "./playlist-form";
import { ResultsSkeleton } from "./results-skeleton";
import { ErrorState } from "./error-state";
import { PlaylistDashboard } from "./playlist-dashboard";
import { HistoryPanel } from "./history-panel";
import { usePlaylist } from "@/hooks/use-playlist";
import { usePlaylistHistory } from "@/hooks/use-playlist-history";

export function PlaylistPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, isLoading, error, fetchPlaylist, reset } = usePlaylist();
  const { history, bookmarks, clearHistory } = usePlaylistHistory();
  const [lastQuery, setLastQuery] = useState<string | null>(null);

  const listParam = searchParams.get("list");
  const startParam = searchParams.get("start");
  const goalParam = searchParams.get("goal");

  useEffect(() => {
    if (listParam) {
      setLastQuery(listParam);
      fetchPlaylist(listParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listParam]);

  function handleSubmit(url: string) {
    setLastQuery(url);
    fetchPlaylist(url);
    router.replace(`/?list=${encodeURIComponent(url)}`, { scroll: false });
  }

  function handleSelectFromHistory(playlistId: string) {
    handleSubmit(playlistId);
  }

  return (
    <div className="space-y-10">
      <section className="text-center sm:text-left">
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          How long will this playlist actually take?
        </h1>
        <p className="mt-2 max-w-2xl text-balance text-muted-foreground sm:text-lg">
          Paste a playlist URL to get the total runtime, remaining time from any video, and how fast
          you'll get through it at 1×–2× speed.
        </p>
        <div className="mt-6">
          <PlaylistForm onSubmit={handleSubmit} isLoading={isLoading} defaultValue={listParam ?? ""} />
        </div>
      </section>

      {isLoading && <ResultsSkeleton />}

      {!isLoading && error && (
        <ErrorState message={error} onRetry={lastQuery ? () => fetchPlaylist(lastQuery) : undefined} />
      )}

      {!isLoading && !error && data && (
        <PlaylistDashboard
          playlist={data}
          initialStartVideoId={startParam}
          initialDailyGoal={goalParam ? Number(goalParam) : null}
        />
      )}

      {!isLoading && !data && !error && (
        <HistoryPanel
          history={history}
          bookmarks={bookmarks}
          onSelect={handleSelectFromHistory}
          onClearHistory={clearHistory}
        />
      )}
    </div>
  );
}
