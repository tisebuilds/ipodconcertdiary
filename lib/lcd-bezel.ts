import type { CSSProperties } from "react";

/** Glossy black LCD sits in the pastel body, with generous Nano-style corners. */
export const LCD_BEZEL_RADIUS_CLASS = "rounded-[22px]";

/**
 * Recessed glossy LCD: black glass, faint rim catch, inner depth.
 */
export const lcdBezelStyle: CSSProperties = {
  background: "linear-gradient(180deg, #111114 0%, #070709 52%, #0a0a0d 100%)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: `
    inset 0 12px 24px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    inset 0 -1px 0 rgba(0, 0, 0, 0.55),
    0 1px 0 rgba(255, 255, 255, 0.18),
    0 8px 18px rgba(120, 40, 80, 0.18)
  `,
};
