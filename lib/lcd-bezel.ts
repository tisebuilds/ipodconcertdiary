import type { CSSProperties } from "react";

/** Thin dark rim around the glass, concentric with the chassis. Radius lives in CSS so it is not dropped by Tailwind scanning. */
export const LCD_BEZEL_RADIUS_CLASS = "rounded-[18px]";

/**
 * Pink-wheel screen rim: 4px dark glass edge with a lit hairline,
 * visible on every screen including Now Playing.
 */
export const lcdBezelStyle: CSSProperties = {
  padding: 4,
  background: "#030304",
  boxShadow: `
    0 0 0 1px rgba(255, 255, 255, 0.14),
    0 1px 0 rgba(255, 255, 255, 0.06),
    inset 0 1px 2px rgba(0, 0, 0, 0.9)
  `,
};
