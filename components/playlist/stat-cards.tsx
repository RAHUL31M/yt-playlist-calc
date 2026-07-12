import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedCounter } from "./animated-counter";
import { formatDurationLong, formatTimestamp } from "@/lib/duration";
import type {
  PlaylistStats,
  RemainingFromSelection,
} from "@/types/playlist";
import { Clock, Film, Gauge, TriangleAlert } from "lucide-react";

interface StatCardsProps {
  stats: PlaylistStats;
  remaining: RemainingFromSelection;
  completedVideos: number;
}

export function StatCards({
  stats,
  remaining,
  completedVideos,
}: StatCardsProps)  {
  const items = [
  {
    label: "Watched",
    icon: Clock,
    value: `${completedVideos}/${stats.totalVideos}`,
    sub: `${Math.round(
      (completedVideos / Math.max(stats.totalVideos, 1)) * 100
    )}% completed`,
  },
  {
    label: "Remaining",
    icon: Gauge,
    value: formatDurationLong(remaining.remainingSeconds),
    sub: `${remaining.remainingVideoCount} videos left`,
  },
  {
    label: "Longest video",
    icon: Film,
    value: stats.longestVideo
      ? formatTimestamp(stats.longestVideo.durationSeconds!)
      : "—",
    sub: stats.longestVideo?.title ?? "N/A",
  },
  {
    label: "Unavailable",
    icon: TriangleAlert,
    value: String(stats.unavailableVideos),
    sub: "private / deleted",
  },
];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-0">
            <CardTitle>{item.label}</CardTitle>
            <item.icon className="h-4 w-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-xl font-semibold tabular-nums sm:text-2xl">{item.value}</div>
            <p className="mt-1 truncate text-xs text-muted-foreground" title={item.sub}>
              {item.sub}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function HeroDurationDisplay({ totalSeconds }: { totalSeconds: number }) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  return (
    <div>
      <p className="mb-1 text-sm font-medium text-muted-foreground">Total playlist duration</p>
      <div className="flex items-baseline gap-2 font-mono text-5xl font-bold tabular-nums sm:text-6xl">
        <AnimatedCounter value={hours} />
        <span className="text-2xl text-muted-foreground sm:text-3xl">h</span>
        <AnimatedCounter value={minutes} />
        <span className="text-2xl text-muted-foreground sm:text-3xl">m</span>
      </div>
    </div>
  );
}
