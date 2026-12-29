"use client";

import { ConcertVenueBackdrop } from "@/components/ConcertVenueBackdrop";
import { useIpod } from "@/components/IpodContext";
import { IpodBootChime } from "@/components/IpodBootChime";
import { IpodShell } from "@/components/IpodShell";
import { cn } from "@/lib/cn";

export function IpodExperience() {
  const { isPlaying, currentConcert } = useIpod();
  const venueBackdrop = isPlaying && currentConcert !== null;

  return (
    <>
      <ConcertVenueBackdrop concert={currentConcert} active={venueBackdrop} />
      <div
        className={cn(
          "relative z-10 flex min-h-screen items-center justify-center px-3 py-10",
          venueBackdrop ? "bg-transparent" : "bg-white",
        )}
      >
        <IpodBootChime />
        <IpodShell />
      </div>
    </>
  );
}
