"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useFollowSelection } from "@/lib/use-follow-selection";
import { concertPhotoSrc, formatShortDate } from "@/lib/concert-utils";
import { AudioMuteButton } from "@/components/AudioMuteButton";
import { BatteryIcon } from "@/components/BatteryIcon";
import { useIpod } from "@/components/IpodContext";
import type { Concert } from "@/types/concert";

function ListRowArt({ concert }: { concert: Concert }) {
  const src = concertPhotoSrc(concert.photo);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [concert.id, src]);

  if (!src || broken) {
    return (
      <span className="ipod-row-emoji shrink-0 text-[13px] leading-none">
        {concert.emoji}
      </span>
    );
  }

  return (
    <span className="ipod-row-art relative h-[22px] w-[22px] shrink-0 overflow-hidden rounded-[3px] border border-white/15 bg-white/10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={`${concert.id}:${src}`}
        src={src}
        alt={concert.artist}
        width={30}
        height={30}
        className="h-[22px] w-[22px] object-cover"
        loading="lazy"
        decoding="async"
        onError={() => setBroken(true)}
      />
    </span>
  );
}

export function ConcertListView() {
  const { listIndex, currentList, yearFilter, listRowActivate } = useIpod();
  const scrollRef = useRef<HTMLDivElement>(null);
  useFollowSelection(scrollRef, listIndex);

  const title =
    yearFilter === "all" ? "All Concerts" : String(yearFilter);

  return (
    <div className="ipod-screen-clip flex h-full flex-col bg-black text-white">
      <div className="ipod-status-bar grid shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-white/10 px-2 py-[6px] text-[11px] font-semibold leading-none text-white">
        <span className="flex justify-start">
          <AudioMuteButton variant="dark" />
        </span>
        <span className="truncate text-center tracking-tight">
          {title}
        </span>
        <span className="flex justify-end">
          <BatteryIcon className="text-white/80" />
        </span>
      </div>
      <div ref={scrollRef} className="ipod-screen-scroll relative min-h-0 flex-1">
        {currentList.map((c, i) => {
          const selected = i === listIndex;
          return (
            <button
              key={c.id}
              type="button"
              className={cn(
                "ipod-row ipod-list-row flex w-full cursor-pointer items-center justify-between gap-1 border-b border-white/[0.06] px-2.5 py-1.5 text-left font-inherit transition-[background,color] duration-150 ease-out",
                selected
                  ? "bg-white text-black"
                  : "bg-transparent text-white hover:bg-white/[0.06] active:bg-white/[0.1]",
              )}
              onClick={() => listRowActivate(i)}
            >
              <span className="ipod-row-lead flex min-w-0 items-center gap-1.5">
                <ListRowArt concert={c} />
                <span
                  className={cn(
                    "ipod-row-label truncate text-[12px] font-semibold leading-tight tracking-tight",
                    selected ? "text-black" : "text-white",
                  )}
                >
                  {c.artist}
                </span>
              </span>
              <span
                className={cn(
                  "ipod-row-meta shrink-0 text-[10px] font-semibold tabular-nums",
                  selected ? "text-black/70" : "text-white/55",
                )}
              >
                {formatShortDate(c.date)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
