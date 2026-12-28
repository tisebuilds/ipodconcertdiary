"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ClickWheel } from "@/components/ClickWheel";
import { IpodScreen } from "@/components/IpodScreen";
import { LcdBezel } from "@/components/LcdBezel";
import { cn } from "@/lib/cn";
import {
  IPOD_CORNER_RADIUS_PX,
  IPOD_SHELL_HEIGHT_PX,
  IPOD_SHELL_WIDTH_PX,
  IPOD_SLICE_COUNT,
  IPOD_THICKNESS_PX,
} from "@/lib/ipod-hardware";

const FLIP_EASE = [0.18, 0.045, 0.22, 1] as const;
const FLIP_SCALE_MID = 0.987;
const HALF_THICKNESS = IPOD_THICKNESS_PX / 2;
const REST_TOUCH_TILT = { x: 8, y: -12 };

function useShellScale() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () => {
      const padX = 56;
      const padY = 108;
      const availW = Math.max(220, window.innerWidth - padX);
      const availH = Math.max(360, window.innerHeight - padY);
      const next = Math.min(
        1,
        availW / (IPOD_SHELL_WIDTH_PX + IPOD_THICKNESS_PX + 24),
        availH / (IPOD_SHELL_HEIGHT_PX + 72),
      );
      setScale(next);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return scale;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  if (target.closest('[contenteditable="true"]')) return true;
  return false;
}

function AppleLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/apple-logo-white.png"
      alt=""
      width={48}
      height={56}
      draggable={false}
      className={cn("object-contain mix-blend-lighten", className)}
      aria-hidden
    />
  );
}

function ChassisVolume() {
  const slices = Array.from({ length: IPOD_SLICE_COUNT }, (_, i) => {
    const t = i / (IPOD_SLICE_COUNT - 1);
    const z = -HALF_THICKNESS + t * IPOD_THICKNESS_PX;
    return (
      <div
        key={z}
        className="ipod-slice"
        style={{ transform: `translateZ(${z}px)` }}
        aria-hidden
      />
    );
  });

  return (
    <>
      {slices}
      <div className="ipod-rail ipod-rail-left" aria-hidden />
      <div className="ipod-rail ipod-rail-right" aria-hidden>
        <div className="ipod-side-button" />
      </div>
      <div className="ipod-rail ipod-rail-top" aria-hidden />
      <div className="ipod-rail ipod-rail-bottom" aria-hidden>
        <div className="ipod-dock" />
      </div>
    </>
  );
}

export function IpodShell() {
  const scale = useShellScale();
  const reduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [flipInteractionCount, setFlipInteractionCount] = useState(0);
  const [touchLike, setTouchLike] = useState(false);

  const applyTilt = useCallback((x: number, y: number) => {
    const root = stageRef.current;
    if (!root) return;
    root.style.setProperty("--ipod-tilt-x", `${x}deg`);
    root.style.setProperty("--ipod-tilt-y", `${y}deg`);
    root.style.setProperty("--ipod-sheen-x", `${50 + y * 2.4}%`);
    root.style.setProperty("--ipod-sheen-y", `${42 - x * 2.2}%`);
    root.style.setProperty("--ipod-shadow-x", `${y * 1.6}px`);
    root.style.setProperty("--ipod-shadow-y", `${28 + x * 0.8}px`);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const apply = () => {
      setTouchLike(mq.matches);
      if (mq.matches) applyTilt(REST_TOUCH_TILT.x, REST_TOUCH_TILT.y);
      else applyTilt(0, 0);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [applyTilt]);

  const flip = useCallback(() => {
    setFlipInteractionCount((n) => n + 1);
    setFlipped((f) => !f);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
      flip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flip]);

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (touchLike || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    applyTilt(py * -18, px * 22);
  };

  const onPointerLeave = () => {
    if (touchLike) applyTilt(REST_TOUCH_TILT.x, REST_TOUCH_TILT.y);
    else applyTilt(0, 0);
  };

  const faceStyle: CSSProperties = {
    width: IPOD_SHELL_WIDTH_PX,
    height: IPOD_SHELL_HEIGHT_PX,
    borderRadius: IPOD_CORNER_RADIUS_PX,
  };

  return (
    <div
      className="origin-center will-change-transform"
      style={{ transform: `scale(${scale})` }}
    >
      <span className="sr-only" aria-live="polite">
        {flipped ? "Showing back of device" : "Showing front of device"}
      </span>

      <div className="mb-4 flex justify-center">
        <button
          type="button"
          className="ipod-flip-control"
          onClick={flip}
          aria-pressed={flipped}
        >
          {flipped ? "Show front" : "Flip"}
        </button>
      </div>

      <div
        ref={stageRef}
        className="ipod-stage relative mx-auto"
        style={{
          perspective: "980px",
          width: IPOD_SHELL_WIDTH_PX,
          height: IPOD_SHELL_HEIGHT_PX,
        }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div className="ipod-cast-shadow" aria-hidden />
        <div className="ipod-contact-shadow" aria-hidden />

        <div className="ipod-tilt h-full w-full">
          <motion.div
            className="ipod-device h-full w-full"
            initial={false}
            animate={
              reduceMotion
                ? { rotateY: flipped ? 180 : 0, scale: 1 }
                : {
                    rotateY: flipped ? 180 : 0,
                    scale:
                      flipInteractionCount > 0 ? [1, FLIP_SCALE_MID, 1] : 1,
                  }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : flipInteractionCount > 0
                  ? {
                      rotateY: { duration: 0.5, ease: FLIP_EASE },
                      scale: {
                        duration: 0.5,
                        times: [0, 0.5, 1],
                        ease: [FLIP_EASE, FLIP_EASE],
                      },
                    }
                  : { rotateY: { duration: 0.5, ease: FLIP_EASE } }
            }
          >
            <ChassisVolume />

            <div
              className={cn(
                "ipod-face ipod-face-front",
                flipped && "pointer-events-none",
              )}
              style={{
                ...faceStyle,
                transform: `translateZ(${HALF_THICKNESS}px)`,
              }}
              aria-hidden={flipped}
            >
              <div className="ipod-glass">
                <div className="flex h-full flex-col px-[14px] pb-[22px] pt-[20px]">
                  <LcdBezel className="w-full shrink-0">
                    <IpodScreen className="h-[252px]" />
                  </LcdBezel>
                  <div className="flex min-h-0 flex-1 items-center justify-center">
                    <div className="ipod-wheel-well p-[10px]">
                      <ClickWheel />
                    </div>
                  </div>
                </div>
                <div className="ipod-sheen" aria-hidden />
              </div>
              <div className="ipod-sheen" aria-hidden />
            </div>

            <div
              className={cn(
                "ipod-face ipod-face-back flex flex-col items-center px-6 pb-8 pt-12",
                !flipped && "pointer-events-none",
              )}
              style={{
                ...faceStyle,
                transform: `rotateY(180deg) translateZ(${HALF_THICKNESS}px)`,
              }}
              aria-hidden={!flipped}
            >
              <div className="ipod-sheen" aria-hidden />
              <AppleLogo className="h-14 w-12 opacity-90" />
              <div className="ipod-back-etched-title mt-4 w-full text-center font-[system-ui] text-[22px] font-light tracking-[0.04em]">
                <p className="leading-none">iPod</p>
                <p className="mt-1.5 leading-tight">Concert Diary</p>
              </div>
              <div className="mt-auto w-full pt-6">
                <div className="ipod-back-etched-capacity mx-auto w-fit text-center text-[11px] font-medium tracking-[0.18em]">
                  CLASSIC
                </div>
                <p className="ipod-back-etched-legal mt-3 text-center text-[6px] leading-relaxed">
                  Designed by Tise in New York City. Assembled in Cursor.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
