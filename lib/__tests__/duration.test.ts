import { describe, expect, it } from "vitest";
import { parseISODuration, formatDurationShort, formatTimestamp, formatDurationLong } from "../duration";

describe("parseISODuration", () => {
  it("parses hours, minutes, seconds", () => {
    expect(parseISODuration("PT1H2M3S")).toBe(3723);
  });
  it("parses minutes only", () => {
    expect(parseISODuration("PT15M")).toBe(900);
  });
  it("parses seconds only", () => {
    expect(parseISODuration("PT45S")).toBe(45);
  });
  it("parses days", () => {
    expect(parseISODuration("P1DT2H")).toBe(93600);
  });
  it("returns null for livestream placeholder", () => {
    expect(parseISODuration("PT0S")).toBeNull();
  });
  it("returns null for malformed input", () => {
    expect(parseISODuration("not-a-duration")).toBeNull();
  });
  it("returns null for missing input", () => {
    expect(parseISODuration(null)).toBeNull();
    expect(parseISODuration(undefined)).toBeNull();
  });
});

describe("formatTimestamp", () => {
  it("formats sub-hour as M:SS", () => {
    expect(formatTimestamp(125)).toBe("2:05");
  });
  it("formats hour+ as H:MM:SS", () => {
    expect(formatTimestamp(3725)).toBe("1:02:05");
  });
  it("handles null", () => {
    expect(formatTimestamp(null)).toBe("--:--");
  });
});

describe("formatDurationShort", () => {
  it("formats seconds only", () => {
    expect(formatDurationShort(45)).toBe("45s");
  });
  it("formats minutes and seconds", () => {
    expect(formatDurationShort(125)).toBe("2m 5s");
  });
  it("formats hours minutes seconds", () => {
    expect(formatDurationShort(3725)).toBe("1h 2m 5s");
  });
});

describe("formatDurationLong", () => {
  it("formats days hours minutes", () => {
    expect(formatDurationLong(93784)).toBe("1 day, 2 hours, 3 minutes");
  });
  it("omits zero components", () => {
    expect(formatDurationLong(3600)).toBe("1 hour");
  });
});
