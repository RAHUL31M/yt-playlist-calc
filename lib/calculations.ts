import type {
  CalculationResult,
  CompletionEstimate,
  PlaybackSpeed,
  PlaylistStats,
  PlaylistVideo,
  RemainingFromSelection,
  SpeedBreakdown,
} from "@/types/playlist";

export const PLAYBACK_SPEEDS: PlaybackSpeed[] = [1, 1.25, 1.5, 1.75, 2];

function speedBreakdownFor(totalSeconds: number): SpeedBreakdown[] {
  return PLAYBACK_SPEEDS.map((speed) => ({
    speed,
    seconds: totalSeconds / speed,
  }));
}

/** Returns only videos with a known, playable duration. */
export function availableVideos(videos: PlaylistVideo[]): PlaylistVideo[] {
  return videos.filter((v) => !v.isUnavailable && !v.isLive && v.durationSeconds !== null);
}

/**
 * Computes aggregate statistics for an entire playlist: totals, averages,
 * extremes, and playback-speed breakdowns. Pure function — no I/O.
 */
export function computePlaylistStats(videos: PlaylistVideo[]): PlaylistStats {
  const usable = availableVideos(videos);
  const totalDurationSeconds = videos.reduce((sum, v) => sum + (v.durationSeconds ?? 0), 0);
  const totalDurationExcludingUnavailableSeconds = usable.reduce(
    (sum, v) => sum + (v.durationSeconds as number),
    0
  );

  let longestVideo: PlaylistVideo | null = null;
  let shortestVideo: PlaylistVideo | null = null;
  for (const v of usable) {
    const d = v.durationSeconds as number;
    if (!longestVideo || d > (longestVideo.durationSeconds as number)) longestVideo = v;
    if (!shortestVideo || d < (shortestVideo.durationSeconds as number)) shortestVideo = v;
  }

  const averageDurationSeconds = usable.length > 0 ? totalDurationExcludingUnavailableSeconds / usable.length : 0;

  return {
    totalVideos: videos.length,
    availableVideos: usable.length,
    unavailableVideos: videos.length - usable.length,
    totalDurationSeconds,
    totalDurationExcludingUnavailableSeconds,
    averageDurationSeconds,
    longestVideo,
    shortestVideo,
    speedBreakdown: speedBreakdownFor(totalDurationExcludingUnavailableSeconds),
  };
}

/**
 * Computes remaining watch time starting from (and including) a given video,
 * based on playlist position order.
 */
export function computeRemainingFrom(
  videos: PlaylistVideo[],
  fromVideoId: string
): RemainingFromSelection {
  const sorted = [...videos].sort((a, b) => a.position - b.position);
  const startIndex = sorted.findIndex((v) => v.id === fromVideoId);
  const fromPosition = startIndex === -1 ? 0 : sorted[startIndex]!.position;

  const remainingVideos = startIndex === -1 ? sorted : sorted.slice(startIndex);
  const usableRemaining = availableVideos(remainingVideos);
  const remainingSeconds = usableRemaining.reduce((sum, v) => sum + (v.durationSeconds as number), 0);

  return {
    fromVideoId,
    fromPosition,
    remainingSeconds,
    remainingVideoCount: remainingVideos.length,
    speedBreakdown: speedBreakdownFor(remainingSeconds),
  };
}

/**
 * Estimates how many days it will take to finish `totalSeconds` of content
 * given a daily watch-time goal in minutes, and the resulting calendar date.
 */
export function computeCompletionEstimate(
  totalSeconds: number,
  dailyMinutesGoal: number,
  startDate: Date = new Date()
): CompletionEstimate | null {
  if (dailyMinutesGoal <= 0) return null;
  const dailySeconds = dailyMinutesGoal * 60;
  const daysToComplete = Math.max(1, Math.ceil(totalSeconds / dailySeconds));

  const completion = new Date(startDate);
  completion.setDate(completion.getDate() + daysToComplete);

  return {
    dailyMinutesGoal,
    daysToComplete,
    estimatedCompletionDate: completion.toISOString(),
  };
}

/** Convenience wrapper that bundles stats + remaining + completion together. */
export function computeFullResult(
  videos: PlaylistVideo[],
  selectedVideoId: string,
  dailyMinutesGoal: number | null
): CalculationResult {
  const stats = computePlaylistStats(videos);
  const remaining = computeRemainingFrom(videos, selectedVideoId);
  const completion =
    dailyMinutesGoal && dailyMinutesGoal > 0
      ? computeCompletionEstimate(remaining.remainingSeconds, dailyMinutesGoal)
      : null;

  return { stats, remaining, completion };
}
