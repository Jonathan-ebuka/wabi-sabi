"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark, Wordmark } from "@/components/Logo";
import { getLenis } from "@/lib/smooth-scroll";
import { restaurant } from "@/lib/restaurant";

/** Fallback length of the intro if its animations can't be observed (matches the CSS timings). */
const INTRO_MS = 2900;
/** How long the finished logo stays on screen before the intro leaves. */
const LOGO_HOLD_MS = 650;
/** Time for the screen to shrink into the hero card (matches the CSS transition). */
const MORPH_MS = 1000;
/** Time for the overlay to fade once it is in place. */
const FADE_MS = 450;
/** Minimum time the bars loader stays up, so it reads as intentional rather than a flicker. */
const MIN_FIRST_LOAD_MS = 1100;
const MIN_NAVIGATION_MS = 800;
/** Never leave the loader up longer than this, even if a navigation stalls. */
const MAX_MS = 4000;

/**
 * Full-screen loader.
 * - Every full page load (first visit or refresh): "Welcome to 侘寂 Wabi Sabi" on
 *   the hero card's red. On the homepage the screen then shrinks into that card
 *   and 侘寂 settles into the card's characters; elsewhere it fades. Tap or press
 *   a key to skip ahead.
 * - Moving between pages: the animated bars mark.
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
    const el = overlay.current;
    if (!el) return;

    const card = document.querySelector("[data-intro-target]")?.getBoundingClientRect();
    const onScreen = card && card.width > 0 && card.bottom > 0 && card.top < window.innerHeight;
    if (onScreen) {
      // Shrink the red screen to the card's rectangle...
      el.setAttribute("data-exit", "morph");
      const { innerWidth: w, innerHeight: h } = window;
      el.style.clipPath = `inset(${card.top}px ${w - card.right}px ${h - card.bottom}px ${card.left}px)`;
      // ...while 侘寂 moves and scales onto the card's own characters.
      const chars = el.querySelector<HTMLElement>(".intro-chars");
      const glyphs = document.querySelector("[data-intro-target-text]")?.getBoundingClientRect();
      if (chars && glyphs) {
        const from = chars.getBoundingClientRect();
        const dx = glyphs.left + glyphs.width / 2 - (from.left + from.width / 2);
        const dy = glyphs.top + glyphs.height / 2 - (from.top + from.height / 2);
        chars.style.transform = `translate(${dx}px, ${dy}px) scale(${glyphs.height / from.height})`;
      } else {
        el.setAttribute("data-exit", "fade");
      }
      setTimeout(() => setVisible(false), MORPH_MS);
    } else {
      el.setAttribute("data-exit", "fade");
      setVisible(false);
    }

    // Afterwards the overlay becomes the plain bars loader for page changes.
    setTimeout(() => {
      document.documentElement.removeAttribute("data-intro");
      el.removeAttribute("data-exit");
      el.style.clipPath = "";
      el.querySelector<HTMLElement>(".intro-chars")?.style.removeProperty("transform");
    }, (onScreen ? MORPH_MS : 0) + FADE_MS + 100);
  };

  // Hide once the (new) page is showing and the minimum time has passed.
  useEffect(() => {
    overlay.current?.setAttribute("data-ready", "");
    if (isFirstLoad.current && document.documentElement.hasAttribute("data-intro")) {
      isFirstLoad.current = false;
      introActive.current = true;
      // Leave only once the logo has fully faded in (its CSS animation may have
      // started late on a slow load), then let it be seen for a moment.
      let cancelled = false;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const logo = overlay.current?.querySelector(".intro-word");
      const animations = logo?.getAnimations?.() ?? [];
      const leave = () => {
        if (!cancelled) timer = setTimeout(finishIntro, LOGO_HOLD_MS);
      };
      if (animations.length > 0) {
        Promise.all(animations.map((a) => a.finished)).then(leave, leave);
      } else {
        timer = setTimeout(finishIntro, Math.max(0, INTRO_MS - performance.now()));
      }
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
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
      <div className="intro">
        <p className="intro-welcome">Welcome to</p>
        <p lang="ja" className="intro-chars font-jp" aria-label={restaurant.nameJapanese}>
          <span className="intro-char">侘</span>
          <span className="intro-char">寂</span>
        </p>
        <Wordmark className="intro-word h-4 w-auto md:h-5" />
      </div>

      {/* Bars loader */}
      <div className="preloader-bars">{visible && <Mark animated className="w-44 text-ink md:w-56" />}</div>

      <span className="sr-only" role="status">
        {visible ? "Loading" : ""}
      </span>
    </div>
  );
}
