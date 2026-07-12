"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Search, TriangleAlert, Radio } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { formatTimestamp } from "@/lib/duration";
import { cn } from "@/lib/utils";
import type { PlaylistVideo } from "@/types/playlist";

interface VideoTableProps {
  videos: PlaylistVideo[];
  selectedVideoId: string | null;
  onSelectVideo: (video: PlaylistVideo) => void;
}

export function VideoTable({ videos, selectedVideoId, onSelectVideo }: VideoTableProps) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 200);

  const sorted = useMemo(() => [...videos].sort((a, b) => a.position - b.position), [videos]);

  const filtered = useMemo(() => {
    if (!debouncedQuery.trim()) return sorted;
    const q = debouncedQuery.trim().toLowerCase();
    return sorted.filter(
      (v) => v.title.toLowerCase().includes(q) || v.channelTitle.toLowerCase().includes(q)
    );
  }, [sorted, debouncedQuery]);

  return (
    <div>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search videos in this playlist…"
          aria-label="Search videos in this playlist"
          className="pl-9"
        />
      </div>

      <div className="max-h-[520px] overflow-y-auto rounded-md border border-border scrollbar-thin" role="table" aria-label="Playlist videos">
        <ul className="divide-y divide-border" role="rowgroup">
          {filtered.map((video) => {
            const isSelected = video.id === selectedVideoId;
            return (
              <li key={video.playlistItemId} role="row">
                <button
                  type="button"
                  onClick={() => onSelectVideo(video)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                    isSelected && "bg-accent"
                  )}
                >
                  <span className="w-7 shrink-0 text-right font-mono text-xs text-muted-foreground">
                    {video.position + 1}
                  </span>
                  <div className="relative h-10 w-[72px] shrink-0 overflow-hidden rounded bg-muted">
                    {video.thumbnailUrl && (
                      <Image
                        src={video.thumbnailUrl}
                        alt=""
                        fill
                        sizes="72px"
                        className="object-cover"
                        unoptimized
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{video.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{video.channelTitle}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {video.isUnavailable && (
                      <span className="flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
                        <TriangleAlert className="h-3 w-3" /> unavailable
                      </span>
                    )}
                    {video.isLive && (
                      <span className="flex items-center gap-1 rounded-full bg-secondary/15 px-2 py-0.5 text-[11px] font-medium text-secondary">
                        <Radio className="h-3 w-3" /> live
                      </span>
                    )}
                    <span className="w-14 text-right font-mono text-xs tabular-nums text-muted-foreground">
                      {formatTimestamp(video.durationSeconds)}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-muted-foreground">
              No videos match "{debouncedQuery}".
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
