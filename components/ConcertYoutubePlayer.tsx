"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ensureYoutubeIframeAPI } from "@/lib/youtube-iframe-api";

const PLAYER_STATE = {
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
} as const;

type YTPlayerLike = {
  playVideo: () => void;
  pauseVideo: () => void;
  destroy: () => void;
  loadVideoById: (videoId: string, startSeconds?: number) => void;
  getDuration: () => number;
  getCurrentTime: () => number;
};

type YTNamespace = {
  Player: new (
    elId: string,
    options: {
      videoId: string;
      width: string;
      height: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerLike }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerLike }) => void;
      };
    },
  ) => YTPlayerLike;
};

export function ConcertYoutubePlayer({
  videoId,
  isPlaying,
  onEnded,
  onProgress,
}: {
  videoId: string;
  isPlaying: boolean;
  onEnded: () => void;
  onProgress?: (elapsedMs: number, durationMs: number) => void;
}) {
  const reactId = useId().replace(/:/g, "");
  const containerId = `yt-player-${reactId}`;
  const playerRef = useRef<YTPlayerLike | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const loadedVideoIdRef = useRef<string | null>(null);
  const onEndedRef = useRef(onEnded);
  const [apiReady, setApiReady] = useState(false);

  isPlayingRef.current = isPlaying;
  onEndedRef.current = onEnded;

  const syncPlayState = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    try {
      if (isPlayingRef.current) p.playVideo();
      else p.pauseVideo();
    } catch {
      /* noop */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let player: YTPlayerLike | null = null;

    void ensureYoutubeIframeAPI().then(() => {
      if (cancelled) return;
      const YT = (window as unknown as { YT?: YTNamespace }).YT;
      if (!YT?.Player) return;

      const origin =
        typeof window !== "undefined" ? window.location.origin : "";

      player = new YT.Player(containerId, {
        videoId,
        width: "200",
        height: "113",
        playerVars: {
          autoplay: isPlayingRef.current ? 1 : 0,
          playsinline: 1,
          controls: 0,
          fs: 0,
          rel: 0,
          modestbranding: 1,
          ...(origin ? { origin } : {}),
        },
        events: {
          onReady: (e) => {
            if (cancelled) return;
            playerRef.current = e.target;
            loadedVideoIdRef.current = videoId;
            setApiReady(true);
            syncPlayState();
          },
          onStateChange: (e) => {
            if (e.data === PLAYER_STATE.ENDED) onEndedRef.current();
          },
        },
      });
    });

    return () => {
      cancelled = true;
      setApiReady(false);
      playerRef.current = null;
      loadedVideoIdRef.current = null;
      try {
        player?.destroy();
      } catch {
        /* noop */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- single iframe instance per mount
  }, [containerId, syncPlayState]);

  useEffect(() => {
    if (!apiReady) return;
    const p = playerRef.current;
    if (!p) return;
    if (loadedVideoIdRef.current === videoId) {
      syncPlayState();
      return;
    }
    try {
      p.loadVideoById(videoId);
      loadedVideoIdRef.current = videoId;
      syncPlayState();
    } catch {
      /* noop */
    }
  }, [videoId, apiReady, syncPlayState]);

  useEffect(() => {
    if (!apiReady) return;
    syncPlayState();
  }, [isPlaying, apiReady, syncPlayState]);

  useEffect(() => {
    if (!isPlaying || !onProgress) return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      try {
        const d = p.getDuration();
        const t = p.getCurrentTime();
        if (d > 0 && Number.isFinite(t)) {
          onProgress(t * 1000, d * 1000);
        }
      } catch {
        /* noop */
      }
    }, 300);
    return () => window.clearInterval(id);
  }, [isPlaying, onProgress]);

  /* Near-viewport (not far off-screen) so mobile WebKit allows programmatic play. */
  return (
    <div
      className="pointer-events-none fixed left-0 top-0 -z-10 h-px w-px overflow-hidden opacity-0"
      aria-hidden
    >
      <div id={containerId} className="h-[113px] w-[200px]" />
    </div>
  );
}
