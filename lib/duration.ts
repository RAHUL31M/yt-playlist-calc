/**
 * Parsing and formatting for ISO 8601 durations (as returned by YouTube's
 * `contentDetails.duration` field) and generic second counts.
 */

const ISO_8601_DURATION_REGEX =
  /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/;

/**
 * Parses an ISO 8601 duration string (e.g. "PT1H2M3S") into total seconds.
 * Returns null if the string is missing, malformed, or represents zero
 * duration with no time component (which YouTube uses for livestreams).
 */
export function parseISODuration(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const match = ISO_8601_DURATION_REGEX.exec(iso.trim());
  if (!match) return null;

  const days = Number(match[1] ?? 0);
  const hours = Number(match[2] ?? 0);
  const minutes = Number(match[3] ?? 0);
  const seconds = Number(match[4] ?? 0);

  const total = days * 86400 + hours * 3600 + minutes * 60 + seconds;

  // "PT0S" or "P0D" (no time component at all) signals a livestream/premiere
  // with no fixed duration yet.
  if (total === 0 && iso === "PT0S") return null;

  return Math.round(total);
}

/**
 * Formats a whole-second duration into a human readable "Hh Mm Ss" string.
 * Examples: 45 -> "45s", 125 -> "2m 5s", 3725 -> "1h 2m 5s"
 */
export function formatDurationShort(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0s";
  const s = Math.round(totalSeconds);
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 || hours > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(" ");
}

/**
 * Formats seconds as a clock-style timestamp: "H:MM:SS" or "M:SS".
 * Used for individual video durations, mirroring YouTube's own UI.
 */
export function formatTimestamp(totalSeconds: number | null): string {
  if (totalSeconds === null || !Number.isFinite(totalSeconds)) return "--:--";
  const s = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Formats seconds into a long descriptive string, e.g.
 * "3 days, 4 hours, 12 minutes" — used for very large totals where
 * days matter (long courses, marathon playlists).
 */
export function formatDurationLong(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0 minutes";
  const s = Math.round(totalSeconds);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days} day${days !== 1 ? "s" : ""}`);
  if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? "s" : ""}`);
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes} minute${minutes !== 1 ? "s" : ""}`);
  return parts.join(", ");
}
