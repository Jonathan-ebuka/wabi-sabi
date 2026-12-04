"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/smooth-scroll";

gsap.registerPlugin(ScrollTrigger);

type Blob = { cx: number; cy: number; r: number };
type Letter = {
  /** Swelling blobs on the letter itself. */
  seeds: Blob[];
  /** Tendrils: chains of drops reaching out from the letter. */
  tendrils: { x: number; y: number; r: number }[][];
  /** Final blob that floods the hero from this letter. */
  flood: Blob;
};

/** Small deterministic random numbers, so the shapes are the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Hero scroll effect: as you scroll, ink grows out of each letter of WABI like a
 * living liquid (swelling, reaching out in tendrils, merging) until it floods the
 * cream and joins the dark section below. Shapes are drawn in an SVG with a "goo"
 * filter so neighbouring drops merge with clean edges.
 *
 * Every drop starts at radius 0, so nothing covers the hero until you scroll.
 * Place inside the hero (position: relative), with the giant word marked
 * `data-ink-source`.
 */
export function InkSpread() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [layout, setLayout] = useState<{ w: number; h: number; letters: Letter[] } | null>(null);

  // Measure each letter of the giant word, and plan the ink around it.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const header = svgRef.current?.parentElement;
    if (!header) return;

    let lastWidth = 0;
    const measure = () => {
      const text = header.querySelector<SVGTextElement>("[data-ink-source] text");
      const word = text?.ownerSVGElement;
      if (!text || !word) return;
      const box = header.getBoundingClientRect();
      if (box.width === lastWidth) return;
      lastWidth = box.width;

      const wordBox = word.getBoundingClientRect();
      const scale = wordBox.width / word.viewBox.baseVal.width;
      const diagonal = Math.hypot(box.width, box.height);
      const random = seeded(7);
      const letters: Letter[] = [];

      for (let i = 0; i < text.getNumberOfChars(); i++) {
        const e = text.getExtentOfChar(i);
        const x = wordBox.left - box.left + e.x * scale;
        const y = wordBox.top - box.top + e.y * scale;
        const w = e.width * scale;
        const h = e.height * scale;
        const cx = x + w / 2;
        const top = Math.max(y, wordBox.top - box.top);

        const seeds = [
          { cx, cy: top + h * 0.45, r: w * 0.42 },
          { cx: x + w * 0.2, cy: top + h * 0.15, r: w * 0.22 },
          { cx: x + w * 0.8, cy: top + h * 0.2, r: w * 0.22 },
        ];

        // Three tendrils per letter, reaching up and outwards from its top edge.
        const tendrils = Array.from({ length: 3 }, (_, t) => {
          const startX = x + w * (0.15 + 0.35 * t + random() * 0.1);
          const angle = -Math.PI / 2 + (random() - 0.5) * 1.6; // mostly upward
          const length = box.height * (0.35 + random() * 0.3);
          const drops = 14;
          // Drops overlap so the tendril reads as one continuous strand, tapering to its tip.
          const base = Math.max((length / drops) * 0.75, w * 0.06);
          const sway = w * 0.18 * (random() - 0.5);
          return Array.from({ length: drops }, (_, k) => {
            const f = (k + 1) / drops;
            // A gentle curve so tendrils don't look ruler-straight.
            const bend = Math.sin(f * Math.PI) * sway;
            return {
              x: startX + Math.cos(angle) * length * f + bend,
              y: top + Math.sin(angle) * length * f,
              r: Math.max(2.5, base * (1 - f * 0.55)),
            };
          });
        });

        letters.push({ seeds, tendrils, flood: { cx, cy: top + h * 0.4, r: diagonal } });
      }
      setLayout({ w: box.width, h: box.height, letters });
    };

    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    document.fonts.ready.then(measure);
    const observer = new ResizeObserver(onResize);
    observer.observe(header);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  // Scroll-driven growth, rebuilt whenever the layout changes.
  useEffect(() => {
    const svg = svgRef.current;
    const header = svg?.parentElement;
    if (!svg || !header || !layout) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: header, start: "top top", end: "bottom 5%", scrub: 0.6 },
      });

      layout.letters.forEach((letter, i) => {
        const at = i * 0.07; // each letter starts a beat after the one before
        const group = svg.querySelector(`[data-letter="${i}"]`);
        if (!group) return;

        group.querySelectorAll<SVGCircleElement>("[data-seed]").forEach((c, s) => {
          tl.to(c, { attr: { r: letter.seeds[s].r }, duration: 0.3, ease: "power2.out" }, at + s * 0.03);
        });

        group.querySelectorAll<SVGGElement>("[data-tendril]").forEach((t, ti) => {
          t.querySelectorAll<SVGCircleElement>("circle").forEach((c, k) => {
            const drop = letter.tendrils[ti][k];
            tl.to(c, { attr: { r: drop.r }, duration: 0.1, ease: "power1.out" }, at + 0.04 + ti * 0.03 + k * 0.018);
          });
        });

        const flood = group.querySelector("[data-flood]");
        tl.to(flood, { attr: { r: letter.flood.r }, duration: 0.7 - at, ease: "power2.in" }, at + 0.3);
      });
    }, svg);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [layout]);

  const blur = layout ? Math.max(5, Math.min(12, layout.w / 110)) : 8;

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
      viewBox={layout ? `0 0 ${layout.w} ${layout.h}` : undefined}
      preserveAspectRatio="none"
    >
      {layout && (
        <>
          <defs>
            <filter
              id="ink-goo"
              x="0"
              y="0"
              width={layout.w}
              height={layout.h}
              filterUnits="userSpaceOnUse"
              // sRGB keeps the ink exactly the same brown as the letters.
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation={blur} />
              {/* Sharpen the blurred edge back to a crisp liquid outline. */}
              <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
            </filter>
          </defs>
          <g filter="url(#ink-goo)" className="fill-ink">
            {layout.letters.map((letter, i) => (
              <g key={i} data-letter={i}>
                {letter.seeds.map((s, k) => (
                  <circle key={k} data-seed cx={s.cx} cy={s.cy} r={0} />
                ))}
                {letter.tendrils.map((drops, t) => (
                  <g key={t} data-tendril>
                    {drops.map((d, k) => (
                      <circle key={k} cx={d.x} cy={d.y} r={0} />
                    ))}
                  </g>
                ))}
                <circle data-flood cx={letter.flood.cx} cy={letter.flood.cy} r={0} />
              </g>
            ))}
          </g>
        </>
      )}
    </svg>
  );
}
