"use client";

import { useEffect, useRef, useState } from "react";

/** How long after the last scroll movement the bar fades away. */
const IDLE_MS = 700;

/**
 * A floating copy of the top navigation: it slides in, pinned to the top of the
 * screen on a blurred background, while you scroll down the page, and fades away
 * once you stop scrolling or scroll back up. At the top of the page the normal,
 * in-place navigation is used.
 */
export function ScrollTopBar({ children }: { children: React.ReactNode }) {
  const [shown, setShown] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    let idle: ReturnType<typeof setTimeout>;
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const goingDown = y > lastY.current + 1;
      const goingUp = y < lastY.current - 1;
      lastY.current = y;
      // Only once the in-place navigation has scrolled out of view.
      if (y < 96 || goingUp) setShown(false);
      else if (goingDown) setShown(true);
      clearTimeout(idle);
      idle = setTimeout(() => setShown(false), IDLE_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(idle);
    };
  }, []);

  return (
    <div
      aria-hidden={!shown}
      inert={!shown}
      className={`fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-cream/70 pb-4 backdrop-blur-md transition-[opacity,translate] duration-300 ease-out md:pb-5 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
      }`}
    >
      {children}
    </div>
  );
}
