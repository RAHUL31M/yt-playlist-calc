"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { formatTimestamp } from "@/lib/duration";
import type { PlaylistVideo } from "@/types/playlist";

interface DurationTimelineProps {
  videos: PlaylistVideo[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}

/**
 * The app's signature element: a horizontal scrubber styled after a video
 * player's progress bar. Each tick represents one video in the playlist,
 * scaled by its share of total duration. Dragging the handle picks the
 * "start watching from here" video, mirroring how you'd scrub a real video.
 */
export function DurationTimeline({ videos, selectedIndex, onSelectIndex }: DurationTimelineProps) {
  const sorted = useMemo(() => [...videos].sort((a, b) => a.position - b.position), [videos]);
  const total = sorted.reduce((sum, v) => sum + (v.durationSeconds ?? 0), 0) || 1;

  const cumulativeBeforeSelected = sorted
    .slice(0, selectedIndex)
    .reduce((sum, v) => sum + (v.durationSeconds ?? 0), 0);
  const fillPercent = Math.min(100, (cumulativeBeforeSelected / total) * 100);

  const selected = sorted[selectedIndex];

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between font-mono text-xs text-muted-foreground">
        <span>0:00</span>
        <span className="hidden sm:inline">{sorted.length} videos on the reel</span>
        <span>{formatTimestamp(total)}</span>
      </div>

      {/* Track with per-video tick marks, chapter-style */}
      <div className="relative">
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-timeline">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-primary"
            style={{ ["--fill" as string]: `${fillPercent}%` }}
            initial={{ width: 0 }}
            animate={{ width: `${fillPercent}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
          <div className="pointer-events-none absolute inset-0 flex">
            {sorted.map((v) => {
              const widthPercent = ((v.durationSeconds ?? 0) / total) * 100;
              return (
                <div
                  key={v.playlistItemId}
                  style={{ width: `${widthPercent}%` }}
                  className="border-r border-background/40 last:border-r-0"
                />
              );
            })}
          </div>
        </div>

        <Slider
          className="absolute inset-0 top-1/2 -translate-y-1/2"
          min={0}
          max={Math.max(0, sorted.length - 1)}
          step={1}
          value={[selectedIndex]}
          onValueChange={([v]) => onSelectIndex(v ?? 0)}
        />
      </div>

      {selected && (
        <div className="mt-3 truncate text-sm text-muted-foreground">
          Starting from{" "}
          <span className="font-medium text-foreground">
            #{selected.position + 1} — {selected.title}
          </span>
        </div>
      )}
    </div>
  );
}
