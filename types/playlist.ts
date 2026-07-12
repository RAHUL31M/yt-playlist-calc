/**
 * Core domain types for the YT Playlist Duration Calculator.
 * Keep these in sync with the YouTube Data API v3 response shapes we consume.
 */

export interface PlaylistVideo {
  id: string; // YouTube video ID
  playlistItemId: string; // ID of the playlistItem (needed for ordering)
  position: number; // 0-indexed position within the playlist
  title: string;
  channelTitle: string;
  thumbnailUrl: string | null;
  /** ISO 8601 duration string as returned by the API, e.g. "PT1H2M3S" */
  durationISO: string | null;
  /** Duration in whole seconds. Null when unavailable/private/live. */
  durationSeconds: number | null;
  /** True if the video is deleted, private, or otherwise has no watchable duration. */
  isUnavailable: boolean;
  /** True if the video is a livestream (duration is not meaningful). */
  isLive: boolean;
}

export interface PlaylistMeta {
  id: string;
  title: string;
  description: string;
  channelTitle: string;
  thumbnailUrl: string | null;
  videoCount: number;
}

export interface PlaylistData {
  meta: PlaylistMeta;
  videos: PlaylistVideo[];
  fetchedAt: string; // ISO timestamp
}

export type PlaybackSpeed = 1 | 1.25 | 1.5 | 1.75 | 2;

export interface SpeedBreakdown {
  speed: PlaybackSpeed;
  seconds: number;
}

export interface PlaylistStats {
  totalVideos: number;
  availableVideos: number;
  unavailableVideos: number;
  totalDurationSeconds: number;
  totalDurationExcludingUnavailableSeconds: number;
  averageDurationSeconds: number;
  longestVideo: PlaylistVideo | null;
  shortestVideo: PlaylistVideo | null;
  speedBreakdown: SpeedBreakdown[];
}

export interface RemainingFromSelection {
  fromVideoId: string;
  fromPosition: number;
  remainingSeconds: number;
  remainingVideoCount: number;
  speedBreakdown: SpeedBreakdown[];
}

export interface CompletionEstimate {
  dailyMinutesGoal: number;
  daysToComplete: number;
  estimatedCompletionDate: string; // ISO date
}

export interface CalculationResult {
  stats: PlaylistStats;
  remaining: RemainingFromSelection;
  completion: CompletionEstimate | null;
}

export interface AnalyzedPlaylistSummary {
  playlistId: string;
  title: string;
  thumbnailUrl: string | null;
  videoCount: number;
  totalDurationSeconds: number;
  analyzedAt: string;
}
