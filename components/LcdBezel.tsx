"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { LCD_BEZEL_RADIUS_CLASS, lcdBezelStyle } from "@/lib/lcd-bezel";

type LcdBezelProps = {
  children: ReactNode;
  className?: string;
};

export function LcdBezel({ children, className }: LcdBezelProps) {
  return (
    <div
      className={cn(
        LCD_BEZEL_RADIUS_CLASS,
        "relative overflow-hidden p-[5px]",
        className,
      )}
      style={lcdBezelStyle}
    >
      {children}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-[3]",
          LCD_BEZEL_RADIUS_CLASS,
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
