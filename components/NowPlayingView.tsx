"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ProgressBar } from "@/components/ProgressBar";
import { AudioMuteButton } from "@/components/AudioMuteButton";
import { useIpod } from "@/components/IpodContext";
import { concertPhotoSrc, parseYoutubeVideoId } from "@/lib/concert-utils";

const albumArtRevealTransition = {
  type: "spring" as const,
  stiffness: 380,
  damping: 17,
  mass: 0.72,
};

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
      <div className="flex h-full items-center justify-center bg-black text-[11px] text-white/50">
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

  const title = highlightSong || artist;
  const subtitle = [artist, venue || city].filter(Boolean).join(" · ");

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-black text-white">
      <button
        type="button"
        className="absolute inset-0 z-0 cursor-pointer border-0 bg-transparent p-0"
        onClick={playPause}
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {showArt && photoSrc ? (
          <motion.div
            key={`art-${currentConcert.id}:${photoSrc}`}
            className="relative h-full w-full origin-center bg-black"
            initial={{ scale: 0.68 }}
            animate={{ scale: 1 }}
            transition={albumArtRevealTransition}
          >
            {/* Local /public assets; Next/Image inside motion scale can paint blank in WebKit */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt={artist}
              className="h-full w-full object-cover [transform:translateZ(0)]"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              onError={() => setArtBroken(true)}
            />
          </motion.div>
        ) : (
          <motion.div
            key={`emoji-${currentConcert.id}`}
            className="flex h-full w-full origin-center items-center justify-center"
            style={{ background: bg }}
            initial={{ scale: 0.68 }}
            animate={{ scale: 1 }}
            transition={albumArtRevealTransition}
          >
            <span className="select-none text-[56px] leading-none">
              {emoji}
            </span>
          </motion.div>
        )}
      </button>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-end p-2">
        <span className="pointer-events-auto">
          <AudioMuteButton variant="dark" />
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black via-black/78 to-transparent px-3 pb-3 pt-16">
        <div className="text-[13px] font-bold leading-tight text-white">
          {title}
        </div>
        <div className="mt-0.5 text-[10px] font-normal text-white/55">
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
            <div className="text-[8px] text-white/40">Paused</div>
          ) : (
            <span />
          )}
          <span className="rounded-full bg-white/12 px-2 py-[2px] text-[9px] tracking-[0.18em] text-white/70">
            •••
          </span>
        </div>
      </div>
    </div>
  );
}
