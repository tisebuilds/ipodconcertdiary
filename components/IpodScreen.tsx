"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { ConcertListView } from "@/components/ConcertListView";
import { MenuView } from "@/components/MenuView";
import { NowPlayingView } from "@/components/NowPlayingView";
import { useIpod } from "@/components/IpodContext";

type IpodScreenProps = {
  className?: string;
};

const ease = [0.25, 0.9, 0.35, 1] as const;

export function IpodScreen({ className }: IpodScreenProps) {
  const { view, transitionDir } = useIpod();
  const reduceMotion = useReducedMotion();
  const nowPlaying = view === "nowPlaying";

  const duration =
    reduceMotion ? 0 : transitionDir === "forward" ? 0.22 : 0.2;

  const variants = reduceMotion
    ? {
        enter: { x: 0, opacity: 1, zIndex: 0 },
        center: { x: 0, opacity: 1, zIndex: 0 },
        exit: { x: 0, opacity: 1, zIndex: 0 },
      }
    : {
        enter: (dir: "forward" | "back") => ({
          x: dir === "forward" ? "100%" : "-100%",
          opacity: 0.92,
          zIndex: dir === "forward" ? 1 : 0,
        }),
        center: { x: 0, opacity: 1, zIndex: 0 },
        exit: (dir: "forward" | "back") => ({
          x: dir === "forward" ? "-100%" : "100%",
          opacity: 0.92,
          zIndex: dir === "forward" ? 0 : 1,
        }),
      };

  return (
    <div
      className={cn(
        "ipod-screen relative flex min-h-0 shrink-0 flex-col overflow-hidden bg-black",
        "rounded-[14px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]",
        className,
      )}
    >
      <div className="ipod-screen-clip relative z-0 flex min-h-0 flex-1 flex-col overflow-hidden">
        <AnimatePresence initial={false} custom={transitionDir} mode="sync">
          <motion.div
            key={view}
            custom={transitionDir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration, ease }}
            className="ipod-screen-clip absolute inset-0 flex min-h-0 flex-col font-ipod"
          >
            {view === "menu" ? <MenuView /> : null}
            {view === "list" ? <ConcertListView /> : null}
            {view === "nowPlaying" ? <NowPlayingView /> : null}
          </motion.div>
        </AnimatePresence>
      </div>
      {nowPlaying ? null : (
        <div
          className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit]"
          style={{
            background: `linear-gradient(
            118deg,
            transparent 0%,
            transparent 24%,
            rgba(255, 255, 255, 0.08) 34%,
            rgba(255, 255, 255, 0.26) 46%,
            rgba(255, 255, 255, 0.07) 56%,
            transparent 70%
          )`,
            boxShadow: "inset 0 0 18px rgba(0, 0, 0, 0.35)",
          }}
          aria-hidden
        />
      )}
    </div>
  );
}
