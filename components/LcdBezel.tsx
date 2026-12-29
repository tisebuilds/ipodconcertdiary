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
      style={flush ? undefined : lcdBezelStyle}
    >
      {children}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-[3]",
          LCD_BEZEL_RADIUS_CLASS,
          flush && "hidden",
        )}
        style={{
          background: `linear-gradient(
            128deg,
            rgba(255, 255, 255, 0.1) 0%,
            rgba(255, 255, 255, 0.03) 18%,
            transparent 42%,
            transparent 100%
          )`,
        }}
        aria-hidden
      />
    </div>
  );
}
