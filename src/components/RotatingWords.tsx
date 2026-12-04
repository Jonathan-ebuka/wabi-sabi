"use client";

import { useEffect, useState } from "react";

/**
 * Two-word phrases split across the width (first word on the left, second on the
 * right), switching to the next phrase every few seconds. Both sides change together.
 */
export function RotatingWords({
  phrases,
  interval = 2600,
  className = "",
}: {
  phrases: [string, string][];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (phrases.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % phrases.length), interval);
    return () => clearInterval(timer);
  }, [phrases.length, interval]);

  const side = (part: 0 | 1) => (
    <span className="grid">
      {phrases.map((phrase, i) => (
        <span
          key={phrase[part]}
          aria-hidden={i !== index}
          // The old word leaves first, then the new one rises in, so they never overlap.
          className={`col-start-1 row-start-1 transition-[opacity,translate] ease-out ${part === 1 ? "text-right" : ""} ${
            i === index
              ? "translate-y-0 opacity-100 delay-300 duration-500"
              : "-translate-y-1.5 opacity-0 duration-300"
          }`}
        >
          {phrase[part]}
        </span>
      ))}
    </span>
  );

  return (
    <span className={`flex justify-between ${className}`}>
      {side(0)}
      {side(1)}
    </span>
  );
}
