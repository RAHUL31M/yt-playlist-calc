"use client";

import Image from "next/image";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PlaylistMeta } from "@/types/playlist";

interface PlaylistHeaderProps {
  meta: PlaylistMeta;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
}

export function PlaylistHeader({ meta, isBookmarked, onToggleBookmark }: PlaylistHeaderProps) {
  return (
    <div className="flex items-start gap-4">
      <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-md bg-muted sm:h-20 sm:w-36">
        {meta.thumbnailUrl && (
          <Image src={meta.thumbnailUrl} alt="" fill sizes="144px" className="object-cover" unoptimized />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-lg font-semibold sm:text-xl">{meta.title}</h2>
        <p className="truncate text-sm text-muted-foreground">
          {meta.channelTitle} · {meta.videoCount} videos
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleBookmark}
        aria-pressed={isBookmarked}
        aria-label={isBookmarked ? "Remove bookmark" : "Bookmark this playlist"}
      >
        {isBookmarked ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5" />}
      </Button>
    </div>
  );
}
