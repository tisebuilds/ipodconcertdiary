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
        "ipod-screenbox relative overflow-hidden",
        LCD_BEZEL_RADIUS_CLASS,
        className,
      )}
      style={lcdBezelStyle}
    >
      {children}
      <div
        className="pointer-events-none absolute inset-0 z-[3] rounded-[inherit]"
        style={{
          background: `linear-gradient(
            118deg,
            transparent 0%,
            transparent 26%,
            rgba(255, 255, 255, 0.07) 36%,
            rgba(255, 255, 255, 0.18) 46%,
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
