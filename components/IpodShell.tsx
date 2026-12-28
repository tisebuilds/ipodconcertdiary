"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ClickWheel } from "@/components/ClickWheel";
import { useIpod } from "@/components/IpodContext";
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
/** Face-on rest. Pointer tilt is temporary and returns here on leave. */
const REST_TILT = { x: 0, y: 0 };

// Set to true to show the "iPod Concert Diary" title beneath the back logo.
const SHOW_BACK_TITLE = false;

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.28'/%3E%3C/svg%3E")`;

const shellBackStyle: CSSProperties = {
  width: IPOD_SHELL_WIDTH_PX,
  backgroundImage: [
    GRAIN,
    "radial-gradient(110% 55% at 38% 20%, rgba(255,226,244,0.55), transparent 72%)",
    "linear-gradient(170deg, #f6b9e1 0%, #f3aadb 50%, #e294c8 100%)",
  ].join(", "),
  backgroundSize: "120px 120px, auto, auto",
  backgroundBlendMode: "soft-light, normal, normal",
  boxShadow: [
    "inset 0 0 0 2px #d48bb9",
    "inset 0 0 0 2.5px #8d4a75",
    "inset 0 0 0 3.5px rgba(255,225,243,0.75)",
    "0 30px 60px -15px rgba(0,0,0,0.35)",
  ].join(", "),
};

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

function TiseLogo({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={className}
      style={{
        background: "linear-gradient(160deg, #e58ac4, #dc7db8)",
        maskImage: "url(/tise-logo.svg)",
        maskMode: "alpha",
        maskSize: "contain",
        maskPosition: "center",
        maskRepeat: "no-repeat",
      }}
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
  const { view } = useIpod();
  const nowPlaying = view === "nowPlaying";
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
      applyTilt(REST_TILT.x, REST_TILT.y);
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

  const tiltLockedRef = useRef(false);

  const onPointerDown = () => {
    tiltLockedRef.current = true;
  };

  const onPointerUp = () => {
    tiltLockedRef.current = false;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (
      touchLike ||
      e.pointerType === "touch" ||
      tiltLockedRef.current ||
      e.buttons !== 0
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    applyTilt(py * -6, px * 8);
  };

  const onPointerLeave = () => {
    tiltLockedRef.current = false;
    applyTilt(REST_TILT.x, REST_TILT.y);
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

      <div
        ref={stageRef}
        className="ipod-stage relative mx-auto"
        style={{
          perspective: "860px",
          width: IPOD_SHELL_WIDTH_PX,
          height: IPOD_SHELL_HEIGHT_PX,
        }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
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
                  <LcdBezel
                    className="h-[264px] w-full shrink-0"
                    flush={nowPlaying}
                  >
                    <IpodScreen className="h-full w-full" flush={nowPlaying} />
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
                "ipod-face ipod-face-back flex flex-col items-center border border-[#a5628c] px-6 pb-8 pt-12",
                !flipped && "pointer-events-none",
              )}
              style={{
                ...faceStyle,
                ...shellBackStyle,
                transform: `rotateY(180deg) translateZ(${HALF_THICKNESS}px)`,
              }}
              aria-hidden={!flipped}
            >
              <div className="ipod-sheen-back" aria-hidden />
              {/* 5th gen Nano: video camera + mic in bottom-left (vertical pill, matches device reference) */}
              {/* Rotated -90deg: local -x is screen down, local +y is screen right. */}
              <div
                className="pointer-events-none absolute bottom-[91.5px] left-[8px] z-10 flex h-[26px] w-[54px] origin-center -rotate-90 items-center justify-between rounded-full pl-[2px] pr-[8px]"
                style={{
                  background:
                    "linear-gradient(225deg, #f0aad9 0%, #e398cb 55%, #d487bb 100%)",
                  boxShadow: [
                    "inset -1.5px 1px 2.5px rgba(255,234,247,0.9)",
                    "inset 2px -1.5px 3.5px rgba(141,74,117,0.45)",
                    "-1px 0.75px 2px rgba(141,74,117,0.45)",
                    "-3.5px 2.5px 7px rgba(110,25,80,0.3)",
                  ].join(", "),
                }}
                aria-hidden
              >
                <span
                  className="flex h-[22px] w-[22px] shrink-0 rotate-90 items-center justify-center rounded-full"
                  style={{
                    background:
                      "conic-gradient(from 200deg, #fbd5ee, #f3aadb 20%, #ffeaf7 35%, #e294c8 55%, #b86d9c 75%, #e294c8 90%, #fbd5ee)",
                    boxShadow: [
                      "inset 0.5px 0.5px 0 rgba(255,240,250,0.9)",
                      "0 0 0 0.5px rgba(110,25,80,0.55)",
                      "0.5px 0.75px 0 #a5628c",
                      "1.5px 2.5px 3.5px rgba(90,20,65,0.55)",
                    ].join(", "),
                  }}
                >
                  <span
                    className="flex h-[19px] w-[19px] items-center justify-center rounded-full"
                    style={{
                      background: [
                        "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.1), transparent 45%)",
                        "radial-gradient(circle closest-side, #0a0a0f 0 20%, #43455a 22.5%, #0b0b10 26% 31%, #30313c 34%, #18181d 38% 60%, #2a2a31 64%, #0f0f12 68% 90%, #030304 94% 100%)",
                      ].join(", "),
                      boxShadow: [
                        "inset 0.75px 0.75px 1.5px rgba(0,0,0,0.9)",
                        "0 0 0 0.5px rgba(70,14,50,0.7)",
                      ].join(", "),
                    }}
                  >
                    <span
                      className="h-[3.5px] w-[3.5px] rounded-full"
                      style={{
                        background:
                          "radial-gradient(circle at 38% 36%, #a9b8ff 0 12%, #3b4270 26%, #12131d 62%)",
                        boxShadow: "0 0 0 0.4px #050507",
                      }}
                    />
                  </span>
                </span>
                <span
                  className="h-[2.5px] w-[2.5px] rounded-full bg-[#8d4a75]"
                  style={{ boxShadow: "-0.5px 0.5px 0.5px rgba(255,230,245,0.7)" }}
                />
              </div>

              <TiseLogo className="ipod-back-logo absolute left-1/2 top-1/2 h-[61px] w-[160px] -translate-x-1/2 -translate-y-1/2" />
              {SHOW_BACK_TITLE && (
                <div className="ipod-back-etched-title absolute inset-x-6 top-[calc(50%+43px)] text-center font-[system-ui] text-[22px] font-light tracking-[0.02em]">
                  <p className="leading-none">iPod</p>
                  <p className="mt-1.5 leading-tight">Concert Diary</p>
                </div>
              )}
              <div className="mt-auto w-full pt-6">
                <div className="ipod-back-etched-capacity mx-auto w-fit rounded-sm border border-[#8f2f6d]/25 bg-[#8f2f6d]/10 px-2 py-0.5 text-center text-[10px] font-medium">
                  8GB
                </div>
                <p className="ipod-back-etched-legal mt-3 text-center text-[5px] leading-relaxed">
                  Model A1320 · Riff by Tise in New York City. Assembled in Cursor.
                  <br />
                  FCC ID: BCGA1320 IC: 579C-A1320
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <p className="ipod-flip-hint">Press the space bar to flip</p>
    </div>
  );
}
