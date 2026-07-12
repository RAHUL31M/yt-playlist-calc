import "server-only";
import { parseISODuration } from "./duration";
import type { PlaylistData, PlaylistMeta, PlaylistVideo } from "@/types/playlist";

const API_BASE = "https://www.googleapis.com/youtube/v3";
const MAX_PLAYLIST_ITEMS_PER_PAGE = 50;
const MAX_VIDEOS_PER_DETAILS_CALL = 50;

export class YouTubeApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: "NOT_FOUND" | "QUOTA_EXCEEDED" | "PRIVATE" | "INVALID_KEY" | "UNKNOWN" = "UNKNOWN"
  ) {
    super(message);
    this.name = "YouTubeApiError";
  }
}

function getApiKey(): string {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    throw new YouTubeApiError(
      "Server is missing YOUTUBE_API_KEY. Set it in your environment variables.",
      500,
      "INVALID_KEY"
    );
  }
  return key;
}

async function youtubeFetch<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${API_BASE}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("key", getApiKey());

  const res = await fetch(url.toString(), { next: { revalidate: 60 * 30 } });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const reason = body?.error?.errors?.[0]?.reason as string | undefined;

    if (res.status === 404 || reason === "playlistNotFound") {
      throw new YouTubeApiError("Playlist not found. Check the URL and try again.", 404, "NOT_FOUND");
    }
    if (reason === "quotaExceeded" || reason === "dailyLimitExceeded") {
      throw new YouTubeApiError(
        "YouTube API quota exceeded for today. Please try again later.",
        429,
        "QUOTA_EXCEEDED"
      );
    }
    if (res.status === 403 && reason === "playlistItemsNotAccessible") {
      throw new YouTubeApiError("This playlist is private and can't be accessed.", 403, "PRIVATE");
    }
    if (res.status === 400 || res.status === 403) {
      throw new YouTubeApiError("Invalid or restricted API key.", res.status, "INVALID_KEY");
    }

    throw new YouTubeApiError(body?.error?.message ?? "YouTube API request failed.", res.status, "UNKNOWN");
  }

  return res.json() as Promise<T>;
}

interface PlaylistListResponse {
  items: Array<{
    id: string;
    snippet: {
      title: string;
      description: string;
      channelTitle: string;
      thumbnails?: { medium?: { url: string }; high?: { url: string } };
    };
    contentDetails: { itemCount: number };
  }>;
}

interface PlaylistItemsResponse {
  items: Array<{
    id: string;
    snippet: {
      title: string;
      channelTitle: string;
      position: number;
      resourceId: { videoId: string };
      thumbnails?: { medium?: { url: string }; default?: { url: string } };
    };
    status?: { privacyStatus: string };
  }>;
  nextPageToken?: string;
}

interface VideosListResponse {
  items: Array<{
    id: string;
    contentDetails: { duration: string };
    liveStreamingDetails?: unknown;
    status?: { privacyStatus: string };
  }>;
}

async function fetchPlaylistMeta(playlistId: string): Promise<PlaylistMeta> {
  const data = await youtubeFetch<PlaylistListResponse>("playlists", {
    part: "snippet,contentDetails",
    id: playlistId,
  });

  const item = data.items[0];
  if (!item) {
    throw new YouTubeApiError("Playlist not found. Check the URL and try again.", 404, "NOT_FOUND");
  }

  return {
    id: playlistId,
    title: item.snippet.title,
    description: item.snippet.description,
    channelTitle: item.snippet.channelTitle,
    thumbnailUrl: item.snippet.thumbnails?.high?.url ?? item.snippet.thumbnails?.medium?.url ?? null,
    videoCount: item.contentDetails.itemCount,
  };
}

/** Fetches every playlistItem across all pages (50 per page). */
async function fetchAllPlaylistItems(
  playlistId: string
): Promise<PlaylistItemsResponse["items"]> {
  const allItems: PlaylistItemsResponse["items"] = [];
  let pageToken: string | undefined;

  do {
    const data = await youtubeFetch<PlaylistItemsResponse>("playlistItems", {
      part: "snippet,status",
      playlistId,
      maxResults: String(MAX_PLAYLIST_ITEMS_PER_PAGE),
      ...(pageToken ? { pageToken } : {}),
    });
    allItems.push(...data.items);
    pageToken = data.nextPageToken;
  } while (pageToken);

  return allItems;
}

/** Fetches contentDetails (duration) for video IDs, batching 50 at a time. */
async function fetchVideoDetails(videoIds: string[]): Promise<Map<string, VideosListResponse["items"][number]>> {
  const map = new Map<string, VideosListResponse["items"][number]>();

  for (let i = 0; i < videoIds.length; i += MAX_VIDEOS_PER_DETAILS_CALL) {
    const batch = videoIds.slice(i, i + MAX_VIDEOS_PER_DETAILS_CALL);
    const data = await youtubeFetch<VideosListResponse>("videos", {
      part: "contentDetails,liveStreamingDetails,status",
      id: batch.join(","),
    });
    for (const item of data.items) map.set(item.id, item);
  }

  return map;
}

/**
 * Fetches complete playlist data: metadata plus every video with its
 * parsed duration, handling pagination and batched detail lookups.
 */
export async function fetchPlaylistData(playlistId: string): Promise<PlaylistData> {
  const [meta, items] = await Promise.all([
    fetchPlaylistMeta(playlistId),
    fetchAllPlaylistItems(playlistId),
  ]);

  const videoIds = items.map((i) => i.snippet.resourceId.videoId).filter(Boolean);
  const detailsMap = await fetchVideoDetails(videoIds);

  const videos: PlaylistVideo[] = items.map((item) => {
    const videoId = item.snippet.resourceId.videoId;
    const details = detailsMap.get(videoId);
    const isDeletedOrPrivate =
      item.snippet.title === "Deleted video" ||
      item.snippet.title === "Private video" ||
      item.status?.privacyStatus === "privacyStatusUnspecified" ||
      !details;

    const isLive = Boolean(details?.liveStreamingDetails);
    const durationISO = details?.contentDetails.duration ?? null;
    const durationSeconds = isLive ? null : parseISODuration(durationISO);

    return {
      id: videoId,
      playlistItemId: item.id,
      position: item.snippet.position,
      title: item.snippet.title,
      channelTitle: item.snippet.channelTitle,
      thumbnailUrl:
        item.snippet.thumbnails?.medium?.url ?? item.snippet.thumbnails?.default?.url ?? null,
      durationISO,
      durationSeconds,
      isUnavailable: isDeletedOrPrivate,
      isLive,
    };
  });

  return { meta, videos, fetchedAt: new Date().toISOString() };
}
