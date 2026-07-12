import { describe, expect, it } from "vitest";
import {
  computePlaylistStats,
  computeRemainingFrom,
  computeCompletionEstimate,
} from "../calculations";
import type { PlaylistVideo } from "@/types/playlist";

function makeVideo(overrides: Partial<PlaylistVideo>): PlaylistVideo {
  return {
    id: "id",
    playlistItemId: "item",
    position: 0,
    title: "Video",
    channelTitle: "Channel",
    thumbnailUrl: null,
    durationISO: "PT10M",
    durationSeconds: 600,
    isUnavailable: false,
    isLive: false,
    ...overrides,
  };
}

const videos: PlaylistVideo[] = [
  makeVideo({ id: "a", position: 0, durationSeconds: 300 }),
  makeVideo({ id: "b", position: 1, durationSeconds: 600 }),
  makeVideo({ id: "c", position: 2, isUnavailable: true, durationSeconds: null }),
  makeVideo({ id: "d", position: 3, durationSeconds: 1200 }),
];

describe("computePlaylistStats", () => {
  const stats = computePlaylistStats(videos);

  it("counts total and available videos correctly", () => {
    expect(stats.totalVideos).toBe(4);
    expect(stats.availableVideos).toBe(3);
    expect(stats.unavailableVideos).toBe(1);
  });

  it("sums duration excluding unavailable videos", () => {
    expect(stats.totalDurationExcludingUnavailableSeconds).toBe(300 + 600 + 1200);
  });

  it("computes average over available videos only", () => {
    expect(stats.averageDurationSeconds).toBeCloseTo((300 + 600 + 1200) / 3);
  });

  it("finds longest and shortest among available videos", () => {
    expect(stats.longestVideo?.id).toBe("d");
    expect(stats.shortestVideo?.id).toBe("a");
  });

  it("computes speed breakdown for 2x", () => {
    const twoX = stats.speedBreakdown.find((s) => s.speed === 2);
    expect(twoX?.seconds).toBeCloseTo((300 + 600 + 1200) / 2);
  });
});

describe("computeRemainingFrom", () => {
  it("includes the selected video and everything after it", () => {
    const remaining = computeRemainingFrom(videos, "b");
    // b (600) + c (unavailable, excluded) + d (1200)
    expect(remaining.remainingSeconds).toBe(600 + 1200);
    expect(remaining.remainingVideoCount).toBe(3);
  });

  it("returns the full remaining set for the first video", () => {
    const remaining = computeRemainingFrom(videos, "a");
    expect(remaining.remainingSeconds).toBe(300 + 600 + 1200);
  });

  it("returns zero remaining for the last video plus only itself", () => {
    const remaining = computeRemainingFrom(videos, "d");
    expect(remaining.remainingSeconds).toBe(1200);
    expect(remaining.remainingVideoCount).toBe(1);
  });
});

describe("computeCompletionEstimate", () => {
  it("returns null for non-positive goals", () => {
    expect(computeCompletionEstimate(3600, 0)).toBeNull();
    expect(computeCompletionEstimate(3600, -5)).toBeNull();
  });

  it("computes days to complete, rounding up", () => {
    const estimate = computeCompletionEstimate(3600 * 5, 60, new Date("2026-01-01T00:00:00Z"));
    expect(estimate?.daysToComplete).toBe(5);
  });

  it("computes a completion date offset by the right number of days", () => {
    const estimate = computeCompletionEstimate(3600, 60, new Date("2026-01-01T00:00:00Z"));
    expect(estimate?.estimatedCompletionDate.startsWith("2026-01-02")).toBe(true);
  });
});
