"use client";

import { useCallback, useEffect } from "react";
import { ConcertYoutubePlayer } from "@/components/ConcertYoutubePlayer";
import { useIpod } from "@/components/IpodContext";
import { parseYoutubeVideoId } from "@/lib/concert-utils";

/** Hoisted YouTube player — stays mounted after first tap so mobile autoplay can chain off the gesture. */
export function IpodYoutubePlayback() {
  const {
    view,
    currentConcert,
    isPlaying,
    advanceNowPlayingTrack,
    setYoutubeProgress,
  } = useIpod();

  const ytId = currentConcert
    ? parseYoutubeVideoId(currentConcert.youtubeVideoId)
    : null;

  useEffect(() => {
    setYoutubeProgress({ elapsedMs: 0, durationMs: 0 });
  }, [currentConcert?.id, ytId, setYoutubeProgress]);

  const onProgress = useCallback(
    (elapsedMs: number, durationMs: number) => {
      setYoutubeProgress({ elapsedMs, durationMs });
    },
    [setYoutubeProgress],
  );

  if (!ytId) return null;

  const shouldPlay = view === "nowPlaying" && isPlaying;

  return (
    <ConcertYoutubePlayer
      videoId={ytId}
      isPlaying={shouldPlay}
      onEnded={advanceNowPlayingTrack}
      onProgress={onProgress}
    />
  );
}
