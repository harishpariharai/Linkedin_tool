import { useEffect, useRef } from "react";

/**
 * For screens where a list and its details share one place on phones and tablets.
 * Scrolls that place to the top whenever `openId` changes. Does nothing on wide screens.
 */
export function useScrollToPanel<T extends HTMLElement>(openId: string) {
  const panel = useRef<T>(null);
  const previous = useRef(openId);
  useEffect(() => {
    if (previous.current === openId) return;
    previous.current = openId;
    if (window.matchMedia("(width < 64rem)").matches) panel.current?.scrollIntoView();
  }, [openId]);
  return panel;
}
