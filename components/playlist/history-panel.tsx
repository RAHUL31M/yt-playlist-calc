"use client";

import Image from "next/image";
import { History, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDurationLong } from "@/lib/duration";
import type { AnalyzedPlaylistSummary } from "@/types/playlist";

interface HistoryPanelProps {
  history: AnalyzedPlaylistSummary[];
  bookmarks: AnalyzedPlaylistSummary[];
  onSelect: (playlistId: string) => void;
  onClearHistory: () => void;
}

export function HistoryPanel({ history, bookmarks, onSelect, onClearHistory }: HistoryPanelProps) {
  if (history.length === 0 && bookmarks.length === 0) return null;

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {bookmarks.length > 0 && (
        <List title="Bookmarked" icon={<Star className="h-4 w-4" />} items={bookmarks} onSelect={onSelect} />
      )}
      {history.length > 0 && (
        <List
          title="Recently analyzed"
          icon={<History className="h-4 w-4" />}
          items={history}
          onSelect={onSelect}
          action={
            <Button variant="ghost" size="sm" onClick={onClearHistory} className="ml-auto text-xs">
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </Button>
          }
        />
      )}
    </div>
  );
}

function List({
  title,
  icon,
  items,
  onSelect,
  action,
}: {
  title: string;
  icon: React.ReactNode;
  items: AnalyzedPlaylistSummary[];
  onSelect: (playlistId: string) => void;
  action?: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        {icon} {title}
        {action}
      </div>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.playlistId}>
            <button
              type="button"
              onClick={() => onSelect(item.playlistId)}
              className="flex w-full items-center gap-3 rounded-md border border-border p-2 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="relative h-9 w-16 shrink-0 overflow-hidden rounded bg-muted">
                {item.thumbnailUrl && (
                  <Image src={item.thumbnailUrl} alt="" fill sizes="64px" className="object-cover" unoptimized />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground">
                  {item.videoCount} videos · {formatDurationLong(item.totalDurationSeconds)}
                </p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
