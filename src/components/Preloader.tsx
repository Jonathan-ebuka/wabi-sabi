"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark, Wordmark } from "@/components/Logo";
import { INTRO_STORAGE_KEY } from "@/lib/intro";
import { getLenis } from "@/lib/smooth-scroll";
import { restaurant } from "@/lib/restaurant";

/** How long the intro plays before the curtain lifts (matches the CSS timings). */
const INTRO_MS = 2700;
/** Time for the curtain to finish lifting. */
const INTRO_EXIT_MS = 900;
/** Minimum time the bars loader stays up, so it reads as intentional rather than a flicker. */
const MIN_FIRST_LOAD_MS = 1100;
const MIN_NAVIGATION_MS = 800;
/** Never leave the loader up longer than this, even if a navigation stalls. */
const MAX_MS = 4000;

/**
 * Full-screen loader.
 * - First visit in a browser session: 侘寂 is inked in at the centre, then the
 *   overlay lifts away to reveal the page. Tap or press a key to skip.
 * - Otherwise (later loads and moving between pages): the animated bars mark.
 * Before JavaScript runs, a CSS fail-safe hides it so the page can never stay covered.
 */
export function Preloader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const shownAt = useRef(0);
  const isFirstLoad = useRef(true);
  const introActive = useRef(false);
  const overlay = useRef<HTMLDivElement>(null);

  const finishIntro = () => {
    if (!introActive.current) return;
    introActive.current = false;
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {}
    setVisible(false);
    // Once the curtain has lifted, later loads use the bars loader.
    setTimeout(() => document.documentElement.removeAttribute("data-intro"), INTRO_EXIT_MS);
  };

  // Hide once the (new) page is showing and the minimum time has passed.
  useEffect(() => {
    overlay.current?.setAttribute("data-ready", "");
    if (isFirstLoad.current && document.documentElement.hasAttribute("data-intro")) {
      isFirstLoad.current = false;
      introActive.current = true;
      const timer = setTimeout(finishIntro, Math.max(0, INTRO_MS - performance.now()));
      return () => clearTimeout(timer);
    }
    const min = isFirstLoad.current ? MIN_FIRST_LOAD_MS : MIN_NAVIGATION_MS;
    isFirstLoad.current = false;
    const wait = Math.max(0, min - (performance.now() - shownAt.current));
    const timer = setTimeout(() => setVisible(false), wait);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Don't let the page scroll underneath the overlay.
  useEffect(() => {
    const lenis = getLenis();
    if (visible) lenis?.stop();
    else lenis?.start();
  }, [visible]);

  // Show when the visitor follows a link to another page on this site; let them skip the intro.
  useEffect(() => {
    let failsafe: ReturnType<typeof setTimeout>;
    const onClick = (e: MouseEvent) => {
      if (introActive.current) {
        finishIntro();
        return;
      }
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
    const onKey = () => introActive.current && finishIntro();
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      clearTimeout(failsafe);
    };
  }, []);

  return (
    <div ref={overlay} className={`preloader ${visible ? "" : "preloader-hidden"}`} aria-hidden={!visible}>
      {/* Intro: shown by CSS only when <html data-intro> is set */}
      <div className="intro">
        <p lang="ja" className="intro-chars font-jp" aria-label={restaurant.nameJapanese}>
          <span className="intro-char">侘</span>
          <span className="intro-char">寂</span>
        </p>
        <span className="intro-line" aria-hidden="true" />
        <Wordmark className="intro-word h-3.5 w-auto text-ink md:h-5" />
      </div>

      {/* Bars loader */}
      <div className="preloader-bars">{visible && <Mark animated className="w-44 text-ink md:w-56" />}</div>

      <span className="sr-only" role="status">
        {visible ? "Loading" : ""}
      </span>
    </div>
  );
}
