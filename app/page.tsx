import { Suspense } from "react";
import { PlaylistPageClient } from "@/components/playlist/playlist-page-client";
import { ThemeToggle } from "@/components/theme-toggle";
import { ResultsSkeleton } from "@/components/playlist/results-skeleton";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="container flex h-16 items-center justify-between">
          <span className="font-mono text-sm font-semibold tracking-tight">
            yt-playlist<span className="text-primary">.</span>calc
          </span>
          <ThemeToggle />
        </div>
      </header>

      <main className="container py-10 sm:py-14">
        <Suspense fallback={<ResultsSkeleton />}>
          <PlaylistPageClient />
        </Suspense>
      </main>

      <footer className="border-t border-border py-8">
        <div className="container text-center text-xs text-muted-foreground">
          Not affiliated with YouTube or Google. Duration data comes from the YouTube Data API v3.
        </div>
      </footer>
    </div>
  );
}
