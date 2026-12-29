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
    </div>
  );
}
