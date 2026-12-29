"use client";

import { useSyncExternalStore } from "react";
import { ConcertVenueBackdrop } from "@/components/ConcertVenueBackdrop";
import { useIpod } from "@/components/IpodContext";
import { IpodBootChime } from "@/components/IpodBootChime";
import { IpodShell } from "@/components/IpodShell";
import { MobileConcertView } from "@/components/MobileConcertView";
import { cn } from "@/lib/cn";
import { MOBILE_MEDIA_QUERY } from "@/lib/mobile-screen-frame";

type Layout = "mobile" | "desktop" | "unknown";

function subscribeLayout(onChange: () => void) {
  const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getLayout(): Layout {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches ? "mobile" : "desktop";
}

/** Server render includes both layouts; CSS shows the right one before hydration. */
function getServerLayout(): Layout {
  return "unknown";
}

export function IpodExperience() {
  const { isPlaying, currentConcert } = useIpod();
  const venueBackdrop = isPlaying && currentConcert !== null;
  const layout = useSyncExternalStore(subscribeLayout, getLayout, getServerLayout);

  return (
    <>
      <IpodBootChime />
      {layout !== "mobile" && (
        <>
          <ConcertVenueBackdrop
            concert={currentConcert}
            active={venueBackdrop}
            className="ipod-desktop-layout"
          />
          <div
            className={cn(
              "ipod-desktop-layout relative z-10 flex min-h-screen items-center justify-center px-3 py-10",
              venueBackdrop ? "bg-transparent" : "bg-[var(--ipod-page)]",
            )}
          >
            <IpodShell />
          </div>
        </>
      )}
      {layout !== "desktop" && <MobileConcertView />}
    </>
  );
}
