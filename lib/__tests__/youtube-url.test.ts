import { describe, expect, it } from "vitest";
import { extractPlaylistId, isValidPlaylistUrlOrId } from "../youtube-url";

describe("extractPlaylistId", () => {
  it("extracts from a standard playlist URL", () => {
    expect(extractPlaylistId("https://www.youtube.com/playlist?list=PLabc123XYZ")).toBe("PLabc123XYZ");
  });

  it("extracts from a watch URL with a list param", () => {
    expect(
      extractPlaylistId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabc123XYZ")
    ).toBe("PLabc123XYZ");
  });

  it("extracts from a youtu.be short URL", () => {
    expect(extractPlaylistId("https://youtu.be/dQw4w9WgXcQ?list=PLabc123XYZ")).toBe("PLabc123XYZ");
  });

  it("extracts from a music.youtube.com URL", () => {
    expect(extractPlaylistId("https://music.youtube.com/playlist?list=PLabc123XYZ")).toBe("PLabc123XYZ");
  });

  it("accepts a raw playlist ID", () => {
    expect(extractPlaylistId("PLabc123XYZ456789")).toBe("PLabc123XYZ456789");
  });

  it("returns null for a non-YouTube URL", () => {
    expect(extractPlaylistId("https://example.com/playlist?list=PLabc123")).toBeNull();
  });

  it("returns null for a YouTube URL with no list param", () => {
    expect(extractPlaylistId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
  });

  it("returns null for empty input", () => {
    expect(extractPlaylistId("")).toBeNull();
  });
});

describe("isValidPlaylistUrlOrId", () => {
  it("matches extractPlaylistId truthiness", () => {
    expect(isValidPlaylistUrlOrId("https://www.youtube.com/playlist?list=PLabc123")).toBe(true);
    expect(isValidPlaylistUrlOrId("garbage")).toBe(false);
  });
});
