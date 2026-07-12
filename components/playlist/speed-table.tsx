import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDurationLong } from "@/lib/duration";
import type { SpeedBreakdown } from "@/types/playlist";

interface SpeedTableProps {
  title: string;
  breakdown: SpeedBreakdown[];
}

export function SpeedTable({ title, breakdown }: SpeedTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <ul className="divide-y divide-border">
          {breakdown.map((row) => (
            <li key={row.speed} className="flex items-center justify-between py-2.5 text-sm">
              <span className="flex items-center gap-2">
                <span className="rounded-full bg-secondary/15 px-2 py-0.5 font-mono text-xs font-semibold text-secondary">
                  {row.speed}×
                </span>
              </span>
              <span className="font-mono tabular-nums text-foreground">{formatDurationLong(row.seconds)}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
