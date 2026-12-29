"use client";

import { useEffect, type RefObject } from "react";

/** On mobile, keep the wheel-selected row inside the list's visible area. */
export function useFollowSelection(
  ref: RefObject<HTMLDivElement | null>,
  index: number,
) {
  useEffect(() => {
    const list = ref.current;
    if (!list?.closest(".ipod-mobile")) return;
    const row = list.children[index] as HTMLElement | undefined;
    if (!row) return;
    const bounds = list.getBoundingClientRect();
    const rect = row.getBoundingClientRect();
    if (rect.top < bounds.top) {
      list.scrollTop -= bounds.top - rect.top;
    } else if (rect.bottom > bounds.bottom) {
      list.scrollTop += rect.bottom - bounds.bottom;
    }
  }, [ref, index]);
}
