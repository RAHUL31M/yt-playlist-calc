"use client";

import { useId, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDurationLong } from "@/lib/duration";
import type { CompletionEstimate } from "@/types/playlist";
import { CalendarCheck } from "lucide-react";

interface CompletionGoalProps {
  dailyMinutes: number | null;
  onChangeDailyMinutes: (minutes: number | null) => void;
  completion: CompletionEstimate | null;
  remainingSeconds: number;
}

export function CompletionGoal({
  dailyMinutes,
  onChangeDailyMinutes,
  completion,
  remainingSeconds,
}: CompletionGoalProps) {
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);

  function handleChange(raw: string) {
    if (raw === "") {
      onChangeDailyMinutes(null);
      setError(null);
      return;
    }
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) {
      setError("Enter a positive number of minutes.");
      return;
    }
    if (n > 1440) {
      setError("Can't exceed 1440 minutes (24 hours) per day.");
      return;
    }
    setError(null);
    onChangeDailyMinutes(Math.round(n));
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2 space-y-0">
        <CalendarCheck className="h-4 w-4 text-muted-foreground" aria-hidden />
        <CardTitle className="text-foreground">Daily watch goal</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <label htmlFor={inputId} className="mb-1.5 block text-xs text-muted-foreground">
          Minutes per day
        </label>
        <Input
          id={inputId}
          type="number"
          inputMode="numeric"
          min={1}
          max={1440}
          placeholder="e.g. 45"
          defaultValue={dailyMinutes ?? ""}
          onChange={(e) => handleChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
        />
        {error && (
          <p id={`${inputId}-error`} role="alert" className="mt-1.5 text-xs text-destructive">
            {error}
          </p>
        )}

        {completion && (
          <div className="mt-4 rounded-md bg-accent p-3 text-sm text-accent-foreground">
            At <span className="font-semibold">{dailyMinutes} min/day</span>, you'll finish the remaining{" "}
            <span className="font-semibold">{formatDurationLong(remainingSeconds)}</span> in{" "}
            <span className="font-semibold">
              {completion.daysToComplete} day{completion.daysToComplete !== 1 ? "s" : ""}
            </span>{" "}
            — around{" "}
            {new Date(completion.estimatedCompletionDate).toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
            .
          </div>
        )}
      </CardContent>
    </Card>
  );
}
