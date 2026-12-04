"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getLenis, prefersReducedMotion, setLenis } from "@/lib/smooth-scroll";

gsap.registerPlugin(ScrollTrigger);
// Phones resize the viewport as the address bar shows and hides; re-measuring then makes the page jump.
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Smooth scrolling (Lenis) and scroll-driven animation (GSAP ScrollTrigger),
 * applied declaratively with data attributes so pages stay server components:
 *
 *   data-reveal                 rises and fades in when scrolled into view
 *   data-reveal-stagger         its children rise in one after another
 *   data-parallax="0.2"         drifts upward at that fraction of its height while scrolling
 *   data-scroll-rotate="40"     rotates by that many degrees across its time on screen
 *   data-drift="6"              slides sideways by that % of its width across its time on screen
 *   data-ink-spread             (hero) ink grows over the section as it scrolls away
 *
 * Everything is skipped for visitors who prefer reduced motion.
 */
export function Motion() {
  const pathname = usePathname();

  // Lenis: one instance for the whole visit, driven by GSAP's ticker so they stay in step.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({
      lerp: 0.09,
      // In-page links like #mains scroll smoothly; each target's CSS scroll-margin clears the sticky menu bar.
      anchors: true,
    });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Scroll animations for the current page; rebuilt after every navigation.
  useEffect(() => {
    // Keep Lenis in step with the router's jump to the top of the new page.
    const lenis = getLenis();
    if (lenis && !window.location.hash) lenis.scrollTo(0, { immediate: true, force: true });

    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 48,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal-stagger]").forEach((parent) => {
        gsap.from(parent.children, {
          y: 36,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: { trigger: parent, start: "top 86%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const speed = Number(el.dataset.parallax) || 0.15;
        gsap.to(el, {
          yPercent: -speed * 100,
          ease: "none",
          scrollTrigger: { trigger: el, start: "clamp(top bottom)", end: "clamp(bottom top)", scrub: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        const distance = Number(el.dataset.drift) || 6;
        gsap.fromTo(
          el,
          { xPercent: -distance / 2 },
          {
            xPercent: distance / 2,
            ease: "none",
            scrollTrigger: { trigger: el, start: "clamp(top bottom)", end: "clamp(bottom top)", scrub: true },
          },
        );
      });

      // Hero: ink spreads from WABI over the cream, finishing as the dark section takes over.
      gsap.utils.toArray<HTMLElement>("[data-ink-spread]").forEach((el) => {
        gsap.fromTo(
          el,
          { "--spread": "0%" },
          {
            "--spread": "125%",
            ease: "power1.in",
            scrollTrigger: { trigger: el.parentElement, start: "top top", end: "bottom 5%", scrub: 0.6 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-scroll-rotate]").forEach((el) => {
        const degrees = Number(el.dataset.scrollRotate) || 30;
        gsap.fromTo(
          el,
          { rotate: -degrees / 2 },
          {
            rotate: degrees / 2,
            ease: "none",
            scrollTrigger: { trigger: el, start: "clamp(top bottom)", end: "clamp(bottom top)", scrub: true },
          },
        );
      });
    });

    // Measure once the new page has laid out.
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(frame);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
