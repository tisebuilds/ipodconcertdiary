"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { readSfxMuted, writeSfxMuted } from "@/lib/ipod-sfx";

export function AudioMuteButton({
  className,
  variant = "light",
}: {
  className?: string;
  /** Light: gray chrome headers. Dark: OLED / Now Playing. */
  variant?: "light" | "dark";
}) {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(readSfxMuted());
    const onChange = () => setMuted(readSfxMuted());
    window.addEventListener("ipod-sfx-muted-change", onChange);
    return () => window.removeEventListener("ipod-sfx-muted-change", onChange);
  }, []);

  const toggle = useCallback(() => {
    const next = !readSfxMuted();
    writeSfxMuted(next);
    setMuted(next);
  }, []);

  const iconClass =
    variant === "dark"
      ? "text-white/80 hover:text-white"
      : "text-[#111]/55 hover:text-[#111]/85";

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        "ipod-mute flex h-5 w-5 shrink-0 items-center justify-center rounded-sm transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white/70",
        iconClass,
        className,
      )}
      aria-label={muted ? "Unmute UI sounds" : "Mute UI sounds"}
      title={muted ? "Unmute clicks" : "Mute clicks"}
    >
      {muted ? (
        <span className="relative block h-3.5 w-3.5" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-full w-full fill-current">
            <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
          </svg>
        </span>
      ) : (
        <span className="relative block h-3.5 w-3.5" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-full w-full fill-current">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
          </svg>
        </span>
      )}
    </button>
  );
}
