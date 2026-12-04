"use client";

import { useEffect, useState } from "react";

/** Shows one word at a time, switching to the next every few seconds. */
export function RotatingWords({
  words,
  interval = 2600,
  className = "",
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(timer);
  }, [words.length, interval]);

  return (
    <span className={`grid ${className}`}>
      {words.map((word, i) => (
        <span
          key={word}
          aria-hidden={i !== index}
          // The old word leaves first, then the new one rises in, so they never overlap.
          className={`col-start-1 row-start-1 transition-[opacity,translate] ease-out ${
            i === index
              ? "translate-y-0 opacity-100 delay-300 duration-500"
              : "-translate-y-1.5 opacity-0 duration-300"
          }`}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
