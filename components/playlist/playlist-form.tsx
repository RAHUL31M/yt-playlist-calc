"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Search } from "lucide-react";
import { playlistUrlSchema, type PlaylistUrlInput } from "@/lib/schemas";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PlaylistFormProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
  defaultValue?: string;
}

export function PlaylistForm({ onSubmit, isLoading, defaultValue }: PlaylistFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PlaylistUrlInput>({
    resolver: zodResolver(playlistUrlSchema),
    defaultValues: { url: defaultValue ?? "" },
  });

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(values.url))}
      className="w-full"
      aria-label="Analyze a YouTube playlist"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            {...register("url")}
            placeholder="Paste a YouTube playlist URL or ID…"
            aria-invalid={!!errors.url}
            aria-describedby={errors.url ? "url-error" : undefined}
            className="pl-10 font-mono text-sm"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <Button type="submit" size="lg" disabled={isLoading} className="sm:w-40">
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Loading
            </>
          ) : (
            "Calculate"
          )}
        </Button>
      </div>
      <p
        id="url-error"
        role="alert"
        className={cn("mt-2 text-sm text-destructive transition-opacity", !errors.url && "opacity-0")}
      >
        {errors.url?.message ?? "placeholder"}
      </p>
    </form>
  );
}
