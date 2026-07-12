import { NextRequest, NextResponse } from "next/server";
import { extractPlaylistId } from "@/lib/youtube-url";
import { fetchPlaylistData, YouTubeApiError } from "@/lib/youtube-api";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const input = req.nextUrl.searchParams.get("url");
  if (!input) {
    return NextResponse.json({ error: "Missing 'url' query parameter." }, { status: 400 });
  }

  const playlistId = extractPlaylistId(input);
  if (!playlistId) {
    return NextResponse.json(
      { error: "That doesn't look like a valid YouTube playlist URL or ID." },
      { status: 400 }
    );
  }

  try {
    const data = await fetchPlaylistData(playlistId);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" },
    });
  } catch (err) {
    if (err instanceof YouTubeApiError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    console.error("Unexpected error fetching playlist:", err);
    return NextResponse.json({ error: "Something went wrong fetching the playlist." }, { status: 500 });
  }
}
