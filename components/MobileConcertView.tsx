"use client";

import { ClickWheel } from "@/components/ClickWheel";
import { useIpod } from "@/components/IpodContext";
import { IpodScreen } from "@/components/IpodScreen";
import { LcdBezel } from "@/components/LcdBezel";

/** Phones get only the iPod's front surface and click wheel, filling the viewport. */
export function MobileConcertView() {
  const { view } = useIpod();
  const nowPlaying = view === "nowPlaying";

  return (
    <div className="ipod-mobile">
      <LcdBezel className="ipod-mobile-screen min-h-0 min-w-0 flex-1" flush={nowPlaying}>
        <IpodScreen className="h-full w-full" flush={nowPlaying} />
      </LcdBezel>
      <div className="ipod-mobile-wheel flex shrink-0 items-center justify-center">
        <div className="ipod-wheel-well p-[11px]">
          <ClickWheel touch />
        </div>
      </div>
      {!nowPlaying && <div className="ipod-sheen ipod-mobile-sheen" aria-hidden />}
    </div>
  );
}
