"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { computeFullResult } from "@/lib/calculations";
import { celebrateCompletion } from "@/lib/confetti";
import { PlaylistHeader } from "./playlist-header";
import { HeroDurationDisplay, StatCards } from "./stat-cards";
import { DurationTimeline } from "./duration-timeline";
import { SpeedTable } from "./speed-table";
import { CompletionGoal } from "./completion-goal";
import { VideoTable } from "./video-table";
import { ExportActions } from "./export-actions";
import { usePlaylistHistory } from "@/hooks/use-playlist-history";
import type { PlaylistData, PlaylistVideo } from "@/types/playlist";

interface PlaylistDashboardProps {
  playlist: PlaylistData;
  initialStartVideoId?: string | null;
  initialDailyGoal?: number | null;
}

export function PlaylistDashboard({
  playlist,
  initialStartVideoId,
  initialDailyGoal,
}: PlaylistDashboardProps) {
  const sortedVideos = useMemo(
    () => [...playlist.videos].sort((a, b) => a.position - b.position),
    [playlist.videos]
  );

  const initialIndex = Math.max(
    0,
    sortedVideos.findIndex((v) => v.id === initialStartVideoId)
  );
  const [selectedIndex, setSelectedIndex] = useState(initialIndex === -1 ? 0 : initialIndex);
  const [dailyMinutes, setDailyMinutes] = useState<number | null>(initialDailyGoal ?? null);
  const { addToHistory, toggleBookmark, isBookmarked } = usePlaylistHistory();
  const hasCelebrated = useRef(false);

  const selectedVideo: PlaylistVideo | undefined = sortedVideos[selectedIndex];

  const result = useMemo(
    () => computeFullResult(playlist.videos, selectedVideo?.id ?? "", dailyMinutes),
    [playlist.videos, selectedVideo?.id, dailyMinutes]
  );

  useEffect(() => {
    addToHistory({
      playlistId: playlist.meta.id,
      title: playlist.meta.title,
      thumbnailUrl: playlist.meta.thumbnailUrl,
      videoCount: playlist.meta.videoCount,
      totalDurationSeconds: result.stats.totalDurationExcludingUnavailableSeconds,
      analyzedAt: new Date().toISOString(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlist.meta.id]);

  useEffect(() => {
    if (selectedIndex === sortedVideos.length - 1 && !hasCelebrated.current && sortedVideos.length > 1) {
      hasCelebrated.current = true;
      celebrateCompletion();
    }
    if (selectedIndex !== sortedVideos.length - 1) hasCelebrated.current = false;
  }, [selectedIndex, sortedVideos.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-8"
    >
      <PlaylistHeader
        meta={playlist.meta}
        isBookmarked={isBookmarked(playlist.meta.id)}
        onToggleBookmark={() =>
          toggleBookmark({
            playlistId: playlist.meta.id,
            title: playlist.meta.title,
            thumbnailUrl: playlist.meta.thumbnailUrl,
            videoCount: playlist.meta.videoCount,
            totalDurationSeconds: result.stats.totalDurationExcludingUnavailableSeconds,
            analyzedAt: new Date().toISOString(),
          })
        }
      />

      <div className="flex flex-wrap items-end justify-between gap-6">
        <HeroDurationDisplay
  totalSeconds={result.remaining.remainingSeconds}
/>
        <ExportActions
          playlist={playlist}
          result={result}
          selectedVideoId={selectedVideo?.id ?? ""}
          dailyMinutes={dailyMinutes}
        />
      </div>

      <DurationTimeline
        videos={playlist.videos}
        selectedIndex={selectedIndex}
        onSelectIndex={setSelectedIndex}
      />

      <StatCards
  stats={result.stats}
  remaining={result.remaining}
  completedVideos={selectedIndex}
/>

      <div className="grid gap-4 lg:grid-cols-3">
        <SpeedTable title="Remaining, by playback speed" breakdown={result.remaining.speedBreakdown} />
        <SpeedTable title="Full playlist, by playback speed" breakdown={result.stats.speedBreakdown} />
        <CompletionGoal
          dailyMinutes={dailyMinutes}
          onChangeDailyMinutes={setDailyMinutes}
          completion={result.completion}
          remainingSeconds={result.remaining.remainingSeconds}
        />
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
          All videos ({playlist.videos.length})
        </h3>
        <VideoTable
          videos={playlist.videos}
          selectedVideoId={selectedVideo?.id ?? null}
          onSelectVideo={(v) => setSelectedIndex(sortedVideos.findIndex((sv) => sv.id === v.id))}
        />
      </div>
    </motion.div>
  );
}
