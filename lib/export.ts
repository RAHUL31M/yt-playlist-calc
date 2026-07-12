import type { CalculationResult, PlaylistData } from "@/types/playlist";
import { formatDurationLong, formatTimestamp } from "./duration";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function exportPlaylistCsv(playlist: PlaylistData) {
  const header = ["#", "Title", "Channel", "Duration", "Duration (s)", "Status"];
  const rows = [...playlist.videos]
    .sort((a, b) => a.position - b.position)
    .map((v) => [
      String(v.position + 1),
      v.title,
      v.channelTitle,
      formatTimestamp(v.durationSeconds),
      String(v.durationSeconds ?? ""),
      v.isUnavailable ? "unavailable" : v.isLive ? "live" : "available",
    ]);

  const csv = [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, `${playlist.meta.title.replace(/[^\w\- ]/g, "").slice(0, 60)}.csv`);
}

export async function exportPlaylistPdf(playlist: PlaylistData, result: CalculationResult) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(playlist.meta.title, 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(playlist.meta.channelTitle, 14, 25);

  doc.setFontSize(11);
  doc.setTextColor(20);
  const summaryLines = [
    `Total videos: ${result.stats.totalVideos} (${result.stats.availableVideos} available)`,
    `Total duration: ${formatDurationLong(result.stats.totalDurationExcludingUnavailableSeconds)}`,
    `Average length: ${formatTimestamp(result.stats.averageDurationSeconds)}`,
    `Remaining from selection: ${formatDurationLong(result.remaining.remainingSeconds)}`,
  ];
  doc.text(summaryLines, 14, 35);

  autoTable(doc, {
    startY: 35 + summaryLines.length * 5 + 6,
    head: [["#", "Title", "Duration", "Status"]],
    body: [...playlist.videos]
      .sort((a, b) => a.position - b.position)
      .map((v) => [
        String(v.position + 1),
        v.title.length > 70 ? v.title.slice(0, 67) + "…" : v.title,
        formatTimestamp(v.durationSeconds),
        v.isUnavailable ? "Unavailable" : v.isLive ? "Live" : "OK",
      ]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [234, 158, 30] },
    columnStyles: { 0: { cellWidth: 10 }, 2: { cellWidth: 22 }, 3: { cellWidth: 22 } },
  });

  doc.save(`${playlist.meta.title.replace(/[^\w\- ]/g, "").slice(0, 60)}.pdf`);
}
