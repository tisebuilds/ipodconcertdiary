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
    "radial-gradient(110% 55% at 38% 20%, color-mix(in srgb, var(--ipod-c1) 80%, transparent), transparent 72%)",
    "linear-gradient(170deg, var(--ipod-body-edge) 0%, var(--ipod-body) 52%, var(--ipod-c4) 100%)",
  ].join(", "),
  backgroundSize: "120px 120px, auto, auto",
  backgroundBlendMode: "soft-light, normal, normal",
  boxShadow: [
    "inset 0 0 0 2px var(--ipod-c4)",
    "inset 0 0 0 2.5px var(--ipod-body-deep)",
    "inset 0 0 0 3.5px color-mix(in srgb, var(--ipod-c1) 80%, transparent)",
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
        background: "linear-gradient(160deg, var(--ipod-c4), var(--ipod-c5))",
        maskImage: "url(/tise-logo.svg)",
        WebkitMaskImage: "url(/tise-logo.svg)",
        maskMode: "alpha",
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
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
              <div className="ipod-front-body">
                <div className="flex h-full flex-col px-[14px] pb-[22px] pt-[20px]">
                  <LcdBezel className="h-[264px] w-full shrink-0">
                    <IpodScreen className="h-full w-full" />
                  </LcdBezel>
                  <div className="flex min-h-0 flex-1 items-center justify-center">
                    <div className="ipod-wheel-well">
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
                "ipod-face ipod-face-back flex flex-col items-center border border-[var(--ipod-c5)] px-6 pb-8 pt-12",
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
              {/* Single camera with the mic below it, top left. */}
              <div
                className="ipod-back-camera pointer-events-none absolute left-[22px] top-[22px] z-10 flex h-[59px] w-[29px] flex-col items-center justify-between rounded-full pb-[11.5px] pt-[3px]"
                style={{
                  background:
                    "linear-gradient(135deg, var(--ipod-c1) 0%, var(--ipod-body) 55%, var(--ipod-c4) 100%)",
                  boxShadow: [
                    "inset 1px 1.5px 2.5px color-mix(in srgb, var(--ipod-c1) 90%, white)",
                    "inset -1.5px -2px 3.5px color-mix(in srgb, var(--ipod-body-deep) 45%, transparent)",
                    "0.75px 1px 2px color-mix(in srgb, var(--ipod-c5) 45%, transparent)",
                    "2.5px 3.5px 7px color-mix(in srgb, var(--ipod-body-deep) 30%, transparent)",
                  ].join(", "),
                }}
                aria-hidden
              >
                <span
                  className="flex h-[23px] w-[23px] shrink-0 items-center justify-center rounded-full"
                  style={{
                    background:
                      "conic-gradient(from 200deg, var(--ipod-c1), var(--ipod-body) 20%, var(--ipod-c2) 35%, var(--ipod-c4) 55%, var(--ipod-body-deep) 75%, var(--ipod-c4) 90%, var(--ipod-c1))",
                    boxShadow: [
                      "inset 0.5px 0.5px 0 color-mix(in srgb, var(--ipod-c1) 90%, white)",
                      "0 0 0 0.5px color-mix(in srgb, var(--ipod-body-deep) 55%, transparent)",
                      "0.5px 0.75px 0 var(--ipod-c5)",
                      "1.5px 2.5px 3.5px color-mix(in srgb, var(--ipod-body-deep) 55%, transparent)",
                    ].join(", "),
                  }}
                >
                  <span
                    className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[#0f0f12]"
                    style={{
                      boxShadow: [
                        "inset 0 0 1.5px #030304",
                        "0 0 0 0.5px rgba(70,14,50,0.7)",
                      ].join(", "),
                    }}
                  >
                    <span
                      className="flex h-[7px] w-[7px] items-center justify-center rounded-full bg-[#12131d]"
                      style={{ boxShadow: "0 0 0 0.75px #30313c" }}
                    >
                      <span
                        className="h-[2px] w-[2px] rounded-full"
                        style={{
                          background:
                            "radial-gradient(circle closest-side, #a9b8ff 0 45%, #3b4270 100%)",
                        }}
                      />
                    </span>
                  </span>
                </span>
                <span
                  className="h-[3px] w-[3px] rounded-full bg-[var(--ipod-body-deep)]"
                  style={{ boxShadow: "0.5px 0.5px 0.5px color-mix(in srgb, var(--ipod-c1) 70%, transparent)" }}
                />
              </div>

              <TiseLogo className="ipod-back-logo absolute left-1/2 top-[148px] h-[96.7px] w-[85px] -translate-x-1/2" />
              {SHOW_BACK_TITLE && (
                <div className="ipod-back-etched-title absolute inset-x-6 top-[292px] text-center font-[system-ui] text-[22px] font-light tracking-[0.02em]">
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
