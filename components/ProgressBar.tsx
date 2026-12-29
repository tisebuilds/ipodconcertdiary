"use client";

import { formatTrackTime } from "@/lib/concert-utils";

type ProgressBarProps = {
  progress: number;
  elapsedMs: number;
  durationMs: number;
};

export function ProgressBar({
  progress,
  elapsedMs,
  durationMs,
}: ProgressBarProps) {
  const elapsedSec = elapsedMs / 1000;
  const totalSec = durationMs / 1000;
  const remainingSec = Math.max(0, totalSec - elapsedSec);
  const pct = Math.min(100, Math.max(0, progress * 100));

  return (
    <div className="ipod-progress flex items-center gap-1.5 text-[8px] tabular-nums text-white/70">
      <span>{formatTrackTime(elapsedSec)}</span>
      <div className="relative h-[2px] min-w-0 flex-1 overflow-hidden rounded-full bg-white/20">
        <div
          className="h-full rounded-full bg-white transition-[width] duration-100 ease-linear"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span>-{formatTrackTime(remainingSec)}</span>
    </div>
  );
}
