# YT Playlist Duration Calculator

Paste a YouTube playlist URL and get its total runtime, remaining time from any video,
watch time at 1×–2× speed, and an estimated finish date based on a daily watch goal.

## Features

- Total playlist duration, average video length, longest/shortest video
- Remaining duration from any selected starting video (drag the timeline scrubber)
- Watch time at 1×, 1.25×, 1.5×, 1.75×, 2× playback speed
- Daily watch-goal completion estimate with a target date
- Automatically excludes private/deleted/unavailable videos from totals
- In-playlist video search
- CSV and PDF export
- Copyable results summary and shareable deep links (`?list=&start=&goal=`)
- Recently analyzed playlists and bookmarks (stored in `localStorage`)
- Dark/light mode, responsive layout, keyboard-accessible, WCAG AA color contrast
- PWA manifest for "Add to Home Screen"

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS · shadcn/ui-style primitives ·
Framer Motion · React Hook Form + Zod · YouTube Data API v3 · Vercel

## Getting started

```bash
npm install
cp .env.example .env.local
# add your YOUTUBE_API_KEY to .env.local
npm run dev
```

Open http://localhost:3000.

### Getting a YouTube Data API key

1. Create/select a project in the [Google Cloud Console](https://console.cloud.google.com/).
2. Enable **YouTube Data API v3** under "APIs & Services → Library".
3. Create an API key under "APIs & Services → Credentials".
4. Restrict the key to the YouTube Data API v3 (recommended) and set it as `YOUTUBE_API_KEY`.

The key is only ever used server-side (in `app/api/playlist/route.ts` and `lib/youtube-api.ts`)
and is never sent to the browser.

## Environment variables

| Variable              | Required | Description                                              |
|------------------------|:--------:|------------------------------------------------------------|
| `YOUTUBE_API_KEY`      | Yes      | Server-side key for the YouTube Data API v3.               |
| `NEXT_PUBLIC_SITE_URL` | No       | Canonical URL used for SEO metadata and share links.        |

## Folder structure

```
app/
  api/playlist/route.ts     # Server route: fetches + normalizes playlist data
  layout.tsx                 # Root layout, fonts, theme, SEO metadata
  page.tsx                   # Home page shell
  robots.ts / sitemap.ts     # SEO
  error.tsx / not-found.tsx  # Error boundaries
  globals.css                # Design tokens + Tailwind layers
components/
  ui/                         # Reusable primitives (button, input, card, tabs, slider…)
  playlist/                   # Feature components (form, dashboard, timeline, tables…)
  theme-provider.tsx, theme-toggle.tsx
lib/
  youtube-api.ts              # YouTube Data API client (server-only, paginated)
  youtube-url.ts               # Playlist URL/ID parsing + share-link builder
  duration.ts                  # ISO 8601 duration parsing/formatting
  calculations.ts              # Pure calculation functions (stats, remaining, ETA)
  export.ts                    # CSV/PDF export
  schemas.ts                   # Zod validation schemas
  confetti.ts, utils.ts
  __tests__/                   # Vitest unit tests
hooks/
  use-playlist.ts               # Fetch + loading/error state
  use-playlist-history.ts       # localStorage history/bookmarks
  use-debounce.ts
types/
  playlist.ts                   # Shared domain types
```

## Architecture notes

- **Calculation logic is pure and framework-free** (`lib/calculations.ts`), so it's unit
  tested independently of React and reused by both the dashboard UI and the PDF/CSV export.
- **The YouTube API key never reaches the client.** All API calls happen in
  `app/api/playlist/route.ts`, which the browser calls instead of Google directly. Responses
  are cached for 30 minutes (`s-maxage=1800`) to reduce quota usage on repeat views.
- **Pagination is handled transparently.** `fetchAllPlaylistItems` loops through
  `playlistItems.list` pages (50/page) and `fetchVideoDetails` batches `videos.list` calls
  (50 IDs/call), so playlists of any size are supported with a bounded number of requests.
- **Unavailable videos are detected, not guessed.** Deleted/private videos surface with
  `title === "Deleted video" | "Private video"` or missing `contentDetails`; livestreams are
  flagged separately since their `duration` is not meaningful.
- **State stays in the URL where it's shareable.** Selected start video and daily goal are
  synced to `?start=` and `?goal=` query params via `buildShareUrl`, so a share link
  reproduces the exact view.

## Testing strategy

- **Unit tests** (Vitest) cover the pure logic that's easiest to get subtly wrong:
  ISO 8601 duration parsing, timestamp formatting, aggregate statistics, remaining-time
  calculation, completion-date math, and playlist URL/ID extraction. Run with:

  ```bash
  npm run test
  ```

- **Manual/E2E checklist** (recommended before release, e.g. with Playwright):
  - Paste each supported URL shape (`playlist?list=`, `watch?v=&list=`, `youtu.be`, raw ID)
  - Playlist with >50 videos (pagination), a playlist containing deleted/private videos,
    and one containing a livestream
  - Drag the timeline scrubber to the first, middle, and last video
  - Set a daily goal, confirm the completion date and CSV/PDF export match the on-screen totals
  - Toggle dark/light mode; verify focus rings are visible on every interactive element
  - Resize to a small mobile viewport and to keyboard-only navigation

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import it in [Vercel](https://vercel.com/new).
3. Add `YOUTUBE_API_KEY` (and optionally `NEXT_PUBLIC_SITE_URL`) under
   **Project Settings → Environment Variables**.
4. Deploy. Vercel auto-detects Next.js; no build config changes are needed.

## Notes

- This project is not affiliated with YouTube or Google.
- `icon-192.png` / `icon-512.png` referenced in `public/manifest.webmanifest` are placeholders —
  add your own app icons before shipping as an installable PWA.
