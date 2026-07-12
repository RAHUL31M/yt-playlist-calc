"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Download, FileText, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportPlaylistCsv, exportPlaylistPdf } from "@/lib/export";
import { buildShareUrl } from "@/lib/youtube-url";
import { formatDurationLong } from "@/lib/duration";
import type { CalculationResult, PlaylistData } from "@/types/playlist";

interface ExportActionsProps {
  playlist: PlaylistData;
  result: CalculationResult;
  selectedVideoId: string;
  dailyMinutes: number | null;
}

export function ExportActions({ playlist, result, selectedVideoId, dailyMinutes }: ExportActionsProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyResults() {
    const text = [
      `${playlist.meta.title}`,
      `Total: ${formatDurationLong(result.stats.totalDurationExcludingUnavailableSeconds)} across ${result.stats.availableVideos} videos`,
      `Remaining from selection: ${formatDurationLong(result.remaining.remainingSeconds)}`,
      `At 1.5×: ${formatDurationLong(result.remaining.remainingSeconds / 1.5)}`,
      `At 2×: ${formatDurationLong(result.remaining.remainingSeconds / 2)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Results copied to clipboard.");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy — your browser blocked clipboard access.");
    }
  }

  async function handleShare() {
    const url = buildShareUrl(window.location.origin, playlist.meta.id, {
      startVideoId: selectedVideoId,
      dailyGoal: dailyMinutes ?? undefined,
    });
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Shareable link copied to clipboard.");
    } catch {
      toast.error("Couldn't copy the link.");
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={handleCopyResults}>
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        Copy results
      </Button>
      <Button variant="outline" size="sm" onClick={handleShare}>
        <Share2 className="h-4 w-4" />
        Share link
      </Button>
      <Button variant="outline" size="sm" onClick={() => exportPlaylistCsv(playlist)}>
        <Download className="h-4 w-4" />
        Export CSV
      </Button>
      <Button variant="outline" size="sm" onClick={() => exportPlaylistPdf(playlist, result)}>
        <FileText className="h-4 w-4" />
        Export PDF
      </Button>
    </div>
  );
}
