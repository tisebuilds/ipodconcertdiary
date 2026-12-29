"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { LCD_BEZEL_RADIUS_CLASS, lcdBezelStyle } from "@/lib/lcd-bezel";

type LcdBezelProps = {
  children: ReactNode;
  className?: string;
  /** Now Playing art fills the OLED edge to edge, with no inner inset frame. */
  flush?: boolean;
};

export function LcdBezel({ children, className, flush = false }: LcdBezelProps) {
  return (
    <div
      className={cn(
        LCD_BEZEL_RADIUS_CLASS,
        "relative overflow-hidden",
        flush ? "p-0" : "p-[5px]",
        className,
      )}
      style={
        flush
          ? {
              background: "#070709",
              boxShadow:
                "0 1px 0 rgba(255, 255, 255, 0.18), 0 8px 18px rgba(120, 40, 80, 0.18)",
            }
          : lcdBezelStyle
      }
    >
      {children}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-[3]",
          LCD_BEZEL_RADIUS_CLASS,
        )}
        style={{
          background: flush
            ? `linear-gradient(
            118deg,
            transparent 0%,
            transparent 28%,
            rgba(255, 255, 255, 0.05) 38%,
            rgba(255, 255, 255, 0.12) 47%,
            rgba(255, 255, 255, 0.03) 56%,
            transparent 68%,
            transparent 100%
          )`
            : `linear-gradient(
            118deg,
            transparent 0%,
            transparent 26%,
            rgba(255, 255, 255, 0.07) 36%,
            rgba(255, 255, 255, 0.2) 46%,
            rgba(255, 255, 255, 0.05) 56%,
            transparent 70%,
            transparent 100%
          )`,
        }}
        aria-hidden
      />
    </div>
  );
}
