import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yt-playlist-duration.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "YT Playlist Duration Calculator — total watch time, at any speed",
    template: "%s · YT Playlist Duration Calculator",
  },
  description:
    "Paste a YouTube playlist URL to get total duration, remaining time from any video, watch time at 1x–2x speed, and a daily-goal completion date.",
  keywords: [
    "youtube playlist duration",
    "youtube playlist length calculator",
    "watch time calculator",
    "playlist total time",
    "youtube playback speed calculator",
  ],
  authors: [{ name: "YT Playlist Duration Calculator" }],
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: "YT Playlist Duration Calculator",
    description:
      "See exactly how long a YouTube playlist takes to finish — total time, remaining time, and speed-adjusted estimates.",
    siteName: "YT Playlist Duration Calculator",
  },
  twitter: {
    card: "summary_large_image",
    title: "YT Playlist Duration Calculator",
    description: "See exactly how long a YouTube playlist takes to finish, at any playback speed.",
  },
  manifest: "/manifest.webmanifest",
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafbfc" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1017" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${mono.variable} font-body`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
