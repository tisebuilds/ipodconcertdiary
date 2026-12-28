import type { CSSProperties } from "react";

/** OLED recess sits inside the continuous black glass, concentric with the chassis. */
export const LCD_BEZEL_RADIUS_CLASS = "rounded-[18px]";

/**
 * Recessed OLED well: inner glass depth, faint rim catch, no plastic divider.
 */
export const lcdBezelStyle: CSSProperties = {
  background: "linear-gradient(180deg, #050506 0%, #0a0b0e 100%)",
  border: "1px solid rgba(255, 255, 255, 0.06)",
  boxShadow: `
    inset 0 10px 22px rgba(0, 0, 0, 0.72),
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    inset 0 -1px 0 rgba(0, 0, 0, 0.55),
    0 1px 0 rgba(255, 255, 255, 0.04)
  `,
};
