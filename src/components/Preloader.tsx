"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/Logo";

/** Minimum time the loader stays up, so it reads as intentional rather than a flicker. */
const MIN_FIRST_LOAD_MS = 1100;
const MIN_NAVIGATION_MS = 800;
/** Never leave the loader up longer than this, even if a navigation stalls. */
const MAX_MS = 4000;

/**
 * Full-screen loader showing the animated bars mark, on first load and while
 * moving between pages. Before JavaScript runs, a CSS fail-safe hides it after
 * a few seconds so the page can never stay covered.
 */
export function Preloader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const shownAt = useRef(0);
  const isFirstLoad = useRef(true);
  const overlay = useRef<HTMLDivElement>(null);

  // Hide once the (new) page is showing and the minimum time has passed.
  useEffect(() => {
    overlay.current?.setAttribute("data-ready", "");
    const min = isFirstLoad.current ? MIN_FIRST_LOAD_MS : MIN_NAVIGATION_MS;
    isFirstLoad.current = false;
    const wait = Math.max(0, min - (performance.now() - shownAt.current));
    const timer = setTimeout(() => setVisible(false), wait);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Show when the visitor follows a link to another page on this site.
  useEffect(() => {
    let failsafe: ReturnType<typeof setTimeout>;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;

      shownAt.current = performance.now();
      setVisible(true);
      clearTimeout(failsafe);
      failsafe = setTimeout(() => setVisible(false), MAX_MS);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      clearTimeout(failsafe);
    };
  }, []);

  return (
    <div ref={overlay} className={`preloader ${visible ? "" : "preloader-hidden"}`} aria-hidden={!visible}>
      {visible && <Mark animated className="w-44 text-ink md:w-56" />}
      <span className="sr-only" role="status">
        {visible ? "Loading" : ""}
      </span>
    </div>
  );
}
