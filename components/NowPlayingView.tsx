"use client";

import { useEffect, useState } from "react";
import { ProgressBar } from "@/components/ProgressBar";
import { AudioMuteButton } from "@/components/AudioMuteButton";
import { useIpod } from "@/components/IpodContext";
import { concertPhotoSrc, parseYoutubeVideoId } from "@/lib/concert-utils";

export function NowPlayingView() {
  const {
    currentConcert,
    isPlaying,
    elapsedMs,
    durationMs,
    progress,
    playPause,
    youtubeProgress,
  } = useIpod();

  const photoSrc = concertPhotoSrc(currentConcert?.photo ?? null);
  const [artBroken, setArtBroken] = useState(false);
  const ytId = currentConcert
    ? parseYoutubeVideoId(currentConcert.youtubeVideoId)
    : null;

  useEffect(() => {
    setArtBroken(false);
  }, [currentConcert?.id, photoSrc]);

  if (!currentConcert) {
    return (
      <div className="ipod-now-playing flex h-full items-center justify-center bg-black text-[11px] text-white/50">
        No concerts
      </div>
    );
  }

  const { artist, highlightSong, emoji, bg, venue, city } = currentConcert;
  const showArt = Boolean(photoSrc) && !artBroken;

  const useYtProgress = Boolean(ytId && youtubeProgress.durationMs > 0);
  const progressForBar = useYtProgress
    ? Math.min(1, youtubeProgress.elapsedMs / youtubeProgress.durationMs)
    : progress;
  const elapsedForBar = useYtProgress ? youtubeProgress.elapsedMs : elapsedMs;
  const durationForBar = useYtProgress ? youtubeProgress.durationMs : durationMs;

  const title = [artist, venue || city].filter(Boolean).join(" · ");
  const subtitle = highlightSong || artist;

  return (
    <div className="ipod-now-playing relative flex h-full flex-col overflow-hidden bg-black text-white">
      <button
        type="button"
        className="ipod-now-play absolute inset-0 z-0 cursor-pointer border-0 bg-transparent p-0"
        onClick={playPause}
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {showArt && photoSrc ? (
          <div
            key={`art-${currentConcert.id}:${photoSrc}`}
            className="ipod-now-art absolute inset-0 h-full w-full bg-black"
          >
            {/* Local /public assets; Next/Image inside motion scale can paint blank in WebKit */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt={artist}
              className="absolute inset-0 h-full w-full object-cover object-center [transform:translateZ(0)]"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              onError={() => setArtBroken(true)}
            />
          </div>
        ) : (
          <div
            key={`emoji-${currentConcert.id}`}
            className="ipod-now-fallback absolute inset-0 flex h-full w-full items-center justify-center"
            style={{ background: bg }}
          >
            <span className="select-none text-[56px] leading-none">
              {emoji}
            </span>
          </div>
        )}
      </button>

      <div className="ipod-now-top pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-end p-2">
        <span className="pointer-events-auto">
          <AudioMuteButton variant="dark" />
        </span>
      </div>

      <div className="ipod-now-caption pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black via-black/78 to-transparent px-3 pb-3 pt-16">
        <div className="ipod-now-title text-[13px] font-bold leading-tight text-white">
          {title}
        </div>
        <div className="ipod-now-subtitle mt-0.5 text-[10px] font-normal text-white/55">
          {subtitle}
        </div>
        <div className="mt-2">
          <ProgressBar
            progress={progressForBar}
            elapsedMs={elapsedForBar}
            durationMs={durationForBar}
          />
        </div>
        <div className="mt-2 flex items-center justify-between">
          {!isPlaying ? (
            <div className="ipod-now-small text-[8px] text-white/40">Paused</div>
          ) : (
            <span />
          )}
          <span className="ipod-now-small rounded-full bg-white/12 px-2 py-[2px] text-[9px] tracking-[0.18em] text-white/70">
            •••
          </span>
        </div>
      </div>
    </div>
  );
}
