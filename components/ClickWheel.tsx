"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { useIpod } from "@/components/IpodContext";

function SkipBackIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 16"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="geometricPrecision"
      aria-hidden
    >
      <rect x="0" y="0" width="3" height="16" rx="0.8" />
      <g
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M13.2 1.1 4.8 8l8.4 6.9Z" />
        <path d="M23.2 1.1 14.8 8l8.4 6.9Z" />
      </g>
    </svg>
  );
}

function SkipForwardIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 16"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="geometricPrecision"
      aria-hidden
    >
      <g
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M.8 1.1 9.2 8l-8.4 6.9Z" />
        <path d="M10.8 1.1 19.2 8l-8.4 6.9Z" />
      </g>
      <rect x="21" y="0" width="3" height="16" rx="0.8" />
    </svg>
  );
}

function PlayPauseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 30 16"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="geometricPrecision"
      aria-hidden
    >
      <path
        d="M1 1.1 13.2 8 1 14.9Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect x="17.4" y="0.4" width="4.4" height="15.2" rx="1" />
      <rect x="25.2" y="0.4" width="4.4" height="15.2" rx="1" />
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

type ClickWheelProps = {
  /** Mobile: spin from anywhere on the ring, larger invisible hit areas, responsive sizing. */
  touch?: boolean;
};

/** Finger travel before a press that began on a ring button becomes a spin. */
const TOUCH_SPIN_SLOP_PX = 10;

export function ClickWheel({ touch = false }: ClickWheelProps = {}) {
  const {
    menuButton,
    scrollUp,
    scrollDown,
    center,
    playPause,
    view,
  } = useIpod();
  const ringRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    lastAngle: number;
    accum: number;
    pointerId: number;
    startX: number;
    startY: number;
    pending: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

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

  useEffect(() => {
    const el = ringRef.current;
    if (!touch || !el) return;
    const block = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
    };
    el.addEventListener("touchmove", block, { passive: false });
    return () => el.removeEventListener("touchmove", block);
  }, [touch]);

  const onRingPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    const button = target.closest("button");
    suppressClickRef.current = false;
    if (button && (!touch || button.dataset.wheelCenter)) return;
    const el = ringRef.current;
    if (!el) return;
    if (touch && dragRef.current) return;
    if (!button) el.setPointerCapture(e.pointerId);
    dragRef.current = {
      lastAngle: pointerAngle(el, e.clientX, e.clientY),
      accum: 0,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      pending: Boolean(button),
    };
  };

  const onRingPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const el = ringRef.current;
    if (!drag || !el) return;
    if (touch && e.pointerId !== drag.pointerId) return;
    if (drag.pending) {
      const moved = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      if (moved < TOUCH_SPIN_SLOP_PX) return;
      // A mouse released elsewhere would leave a stale press behind.
      if (e.pointerType === "mouse" && e.buttons === 0) {
        dragRef.current = null;
        return;
      }
      drag.pending = false;
      suppressClickRef.current = true;
      el.setPointerCapture(e.pointerId);
    }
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
    if (touch && e.pointerId !== dragRef.current.pointerId) return;
    dragRef.current = null;
    if (suppressClickRef.current) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 400);
    }
    if (ringRef.current?.hasPointerCapture(e.pointerId)) {
      ringRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const onRingClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  const hitArea = touch ? "ipod-wheel-hit" : undefined;

  const ringEaseRelease = "duration-[200ms] ease-[cubic-bezier(0.34,1.45,0.64,1)]";

  const segmentPress =
    "ipod-wheel-key select-none touch-manipulation transition-[transform,color] " +
    "duration-[200ms] ease-[cubic-bezier(0.34,1.45,0.64,1)] " +
    "active:duration-[60ms] active:ease-out";

  const wheelScale = touch
    ? "scale(tan(atan2(var(--ipod-wheel-size), var(--ipod-wheel-artboard, 176px))))"
    : "scale(calc(var(--ipod-wheel-size, 176px) / var(--ipod-wheel-artboard, 176px)))";

  return (
    <div
      className="relative mx-auto flex shrink-0 items-center justify-center"
      style={{
        width: "var(--ipod-wheel-size, 176px)",
        height: "var(--ipod-wheel-size, 176px)",
      }}
    >
      <div
        className="relative h-[176px] w-[176px] shrink-0 origin-center will-change-transform"
        style={{
          transform: wheelScale,
        }}
      >
        <div
          ref={ringRef}
          className={cn(
            "ipod-wheel absolute inset-0 origin-center rounded-full transition-transform touch-none",
            ringEaseRelease,
            "has-[button:active]:scale-[0.981] has-[button:active]:duration-[60ms] has-[button:active]:ease-out",
          )}
          onPointerDown={onRingPointerDown}
          onPointerMove={onRingPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={touch ? onRingClickCapture : undefined}
        >
        <button
          type="button"
          aria-label="Menu"
          className={cn(
            segmentPress,
            hitArea,
            "ipod-wheel-menu absolute left-1/2 top-[20px] -translate-x-1/2",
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
            hitArea,
            "absolute left-[22px] top-1/2 flex -translate-y-1/2 items-center justify-center",
            "active:translate-x-[3px] active:-translate-y-1/2",
          )}
          onClick={scrollUp}
        >
          <SkipBackIcon className="ipod-wheel-icon pointer-events-none shrink-0" />
        </button>

        <button
          type="button"
          aria-label="Next"
          className={cn(
            segmentPress,
            hitArea,
            "absolute right-[22px] top-1/2 flex -translate-y-1/2 items-center justify-center",
            "active:-translate-x-[3px] active:-translate-y-1/2",
          )}
          onClick={scrollDown}
        >
          <SkipForwardIcon className="ipod-wheel-icon pointer-events-none shrink-0" />
        </button>

        <button
          type="button"
          aria-label="Play or pause"
          className={cn(
            segmentPress,
            hitArea,
            "absolute bottom-[22px] left-1/2 flex -translate-x-1/2 items-center justify-center gap-px",
            "active:-translate-x-1/2 active:translate-y-[3px]",
            view !== "nowPlaying" &&
              "cursor-default opacity-35 hover:opacity-35 active:translate-y-0",
          )}
          onClick={onPlayRing}
          disabled={view !== "nowPlaying"}
        >
          <PlayPauseIcon className="ipod-wheel-icon ipod-wheel-icon-play pointer-events-none shrink-0" />
        </button>

        <button
          type="button"
          aria-label="Select"
          data-wheel-center="true"
          className={cn(
            "ipod-wheel-center select-none touch-manipulation absolute left-1/2 top-1/2 z-10 h-[64px] w-[64px] rounded-full",
            ringEaseRelease,
            "active:duration-[60ms] active:ease-out",
          )}
          onClick={center}
        />
        </div>
      </div>
    </div>
  );
}
