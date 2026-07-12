import { z } from "zod";
import { isValidPlaylistUrlOrId } from "./youtube-url";

export const playlistUrlSchema = z.object({
  url: z
    .string()
    .min(1, "Paste a playlist URL or ID first.")
    .refine(isValidPlaylistUrlOrId, {
      message: "That doesn't look like a valid YouTube playlist URL or ID.",
    }),
});

export type PlaylistUrlInput = z.infer<typeof playlistUrlSchema>;

export const dailyGoalSchema = z
  .number({ invalid_type_error: "Enter a number of minutes." })
  .int("Whole minutes only.")
  .min(1, "Must be at least 1 minute.")
  .max(1440, "Can't exceed 24 hours (1440 minutes).");
