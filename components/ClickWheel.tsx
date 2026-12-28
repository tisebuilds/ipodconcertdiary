"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { useIpod } from "@/components/IpodContext";

/** Shared 24×24 frame; all media glyphs sit in y=6..18 (12px) for optical alignment. */
const WHEEL_MEDIA_ICON =
  "pointer-events-none h-[0.9rem] w-[0.9rem] shrink-0";

function SkipBackIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="4" y="6" width="2" height="12" rx="0.5" />
      <path d="M9 12 15 7 15 17 9 12zM16 12 22 7 22 17 16 12z" />
    </svg>
  );
}

function SkipForwardIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path d="M15 12 9 7 9 17 15 12zM9 12 3 7 3 17 9 12z" />
      <rect x="18" y="6" width="2" height="12" rx="0.5" />
    </svg>
  );
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path d="M9 6v12l9-6-9-6z" />
    </svg>
  );
}

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path d="M8.5 6h2.5v12h-2.5V6zm4.5 0h2.5v12H13V6z" />
    </svg>
  );
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  if (target.closest('[contenteditable="true"]')) return true;
  return false;
}

function pointerAngle(
  el: HTMLElement,
  clientX: number,
  clientY: number,
): number {
  const rect = el.getBoundingClientRect();
  const x = clientX - (rect.left + rect.width / 2);
  const y = clientY - (rect.top + rect.height / 2);
  return Math.atan2(y, x);
}

export function ClickWheel() {
  const {
    menuButton,
    scrollUp,
    scrollDown,
    center,
    playPause,
    view,
  } = useIpod();
  const ringRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ lastAngle: number; accum: number } | null>(null);

  const onPlayRing = () => {
    if (view === "nowPlaying") playPause();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        scrollDown();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        scrollUp();
      } else if (e.key === "Enter") {
        e.preventDefault();
        center();
      } else if (e.key === "Escape") {
        e.preventDefault();
        menuButton();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [center, menuButton, scrollDown, scrollUp]);

  useEffect(() => {
    const el = ringRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY > 0 || e.deltaX > 0) scrollDown();
      else if (e.deltaY < 0 || e.deltaX < 0) scrollUp();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [scrollDown, scrollUp]);

  const onRingPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("button")) return;
    const el = ringRef.current;
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    dragRef.current = {
      lastAngle: pointerAngle(el, e.clientX, e.clientY),
      accum: 0,
    };
  };

  const onRingPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const el = ringRef.current;
    if (!drag || !el) return;
    const angle = pointerAngle(el, e.clientX, e.clientY);
    let delta = angle - drag.lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    drag.lastAngle = angle;
    drag.accum += delta;
    const step = 0.32;
    while (drag.accum > step) {
      scrollDown();
      drag.accum -= step;
    }
    while (drag.accum < -step) {
      scrollUp();
      drag.accum += step;
    }
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    if (ringRef.current?.hasPointerCapture(e.pointerId)) {
      ringRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const ringEaseRelease = "duration-[200ms] ease-[cubic-bezier(0.34,1.45,0.64,1)]";

  const segmentPress =
    "select-none touch-manipulation transition-[transform,filter] hover:opacity-90 " +
    "duration-[200ms] ease-[cubic-bezier(0.34,1.45,0.64,1)] " +
    "active:duration-[60ms] active:ease-out active:brightness-[0.82]";

  const wheelScale =
    "scale(calc(var(--ipod-wheel-size, 176px) / var(--ipod-wheel-artboard, 176px)))";

  return (
    <div
      className="relative mx-auto flex shrink-0 items-center justify-center"
      style={{
        width: "var(--ipod-wheel-size, 176px)",
        height: "var(--ipod-wheel-size, 176px)",
      }}
    >
      <div
        className="relative h-[176px] w-[176px] origin-center will-change-transform"
        style={{
          transform: wheelScale,
        }}
      >
        <div
          ref={ringRef}
          className={cn(
            "absolute inset-0 origin-center rounded-full transition-transform touch-none",
            ringEaseRelease,
            "has-[button:active]:scale-[0.981] has-[button:active]:duration-[60ms] has-[button:active]:ease-out",
          )}
          style={{
            background: `
              radial-gradient(circle at 34% 28%, #4d525b 0%, #3a3e45 42%, #2c3036 100%)
            `,
            boxShadow: `
              inset -3px -4px 10px rgba(255, 255, 255, 0.08),
              inset 1px 2px 0 rgba(255, 255, 255, 0.12),
              inset 5px 8px 18px rgba(0, 0, 0, 0.38),
              0 1px 0 rgba(255, 255, 255, 0.05)
            `,
          }}
          onPointerDown={onRingPointerDown}
          onPointerMove={onRingPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
        <button
          type="button"
          aria-label="Menu"
          className={cn(
            segmentPress,
            "absolute left-1/2 top-[20px] -translate-x-1/2 text-[9px] font-semibold tracking-[0.16em] text-white",
            "active:-translate-x-1/2 active:translate-y-[3px]",
          )}
          onClick={menuButton}
        >
          MENU
        </button>

        <button
          type="button"
          aria-label="Previous"
          className={cn(
            segmentPress,
            "absolute left-[22px] top-1/2 flex -translate-y-1/2 items-center justify-center text-white",
            "active:translate-x-[3px] active:-translate-y-1/2",
          )}
          onClick={scrollUp}
        >
          <SkipBackIcon className={WHEEL_MEDIA_ICON} />
        </button>

        <button
          type="button"
          aria-label="Next"
          className={cn(
            segmentPress,
            "absolute right-[22px] top-1/2 flex -translate-y-1/2 items-center justify-center text-white",
            "active:-translate-x-[3px] active:-translate-y-1/2",
          )}
          onClick={scrollDown}
        >
          <SkipForwardIcon className={WHEEL_MEDIA_ICON} />
        </button>

        <button
          type="button"
          aria-label="Play or pause"
          className={cn(
            segmentPress,
            "absolute bottom-[22px] left-1/2 flex -translate-x-1/2 items-center justify-center gap-px text-white",
            "active:-translate-x-1/2 active:translate-y-[3px]",
            view !== "nowPlaying" &&
              "cursor-default opacity-35 hover:opacity-35 active:translate-y-0 active:brightness-100",
          )}
          onClick={onPlayRing}
          disabled={view !== "nowPlaying"}
        >
          <PlayIcon className={WHEEL_MEDIA_ICON} />
          <PauseIcon className={WHEEL_MEDIA_ICON} />
        </button>

        <button
          type="button"
          aria-label="Select"
          className={cn(
            "select-none touch-manipulation absolute left-1/2 top-1/2 z-10 h-[64px] w-[64px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#050505] shadow-[inset_0_2px_3px_rgba(255,255,255,0.12),inset_0_-4px_8px_rgba(0,0,0,0.55),0_1px_0_rgba(255,255,255,0.08)] transition-[transform,box-shadow]",
            ringEaseRelease,
            "active:duration-[60ms] active:ease-out",
            "active:scale-[0.94] active:-translate-x-1/2 active:translate-y-[calc(-50%+4px)] active:shadow-[inset_0_8px_14px_rgba(0,0,0,0.55),inset_0_1px_2px_rgba(255,255,255,0.06)]",
          )}
          onClick={center}
        />
        </div>
      </div>
    </div>
  );
}
