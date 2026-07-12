/**
 * Extracts a YouTube playlist ID from any common URL shape, or accepts a
 * raw playlist ID directly. Returns null if nothing valid is found.
 *
 * Supported shapes:
 *  - https://www.youtube.com/playlist?list=PLxxxx
 *  - https://www.youtube.com/watch?v=xxxx&list=PLxxxx
 *  - https://youtu.be/xxxx?list=PLxxxx
 *  - https://music.youtube.com/playlist?list=PLxxxx
 *  - Raw ID: PLxxxx / OLAKxxxx / RDxxxx (YouTube playlist IDs vary in prefix)
 */
export function extractPlaylistId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Raw playlist ID (YouTube playlist IDs are typically 13-42 URL-safe chars)
  if (/^[A-Za-z0-9_-]{10,64}$/.test(trimmed) && !trimmed.includes("http")) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "").replace(/^music\./, "");
    if (host !== "youtube.com" && host !== "youtu.be") return null;

    const listParam = url.searchParams.get("list");
    if (listParam) return listParam;

    return null;
  } catch {
    return null;
  }
}

export function isValidPlaylistUrlOrId(input: string): boolean {
  return extractPlaylistId(input) !== null;
}

/** Builds a shareable app URL that pre-fills a playlist and (optionally) a starting video. */
export function buildShareUrl(
  origin: string,
  playlistId: string,
  options?: { startVideoId?: string; dailyGoal?: number }
): string {
  const url = new URL(origin);
  url.searchParams.set("list", playlistId);
  if (options?.startVideoId) url.searchParams.set("start", options.startVideoId);
  if (options?.dailyGoal) url.searchParams.set("goal", String(options.dailyGoal));
  return url.toString();
}
