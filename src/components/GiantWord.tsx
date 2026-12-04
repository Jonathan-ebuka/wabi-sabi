/**
 * A word set edge to edge in heavy display type, with its foot cut off so it
 * merges into the dark section that follows (the signature of the hero).
 */
export function GiantWord({
  word,
  className = "",
  fillClassName = "fill-ink",
}: {
  word: string;
  className?: string;
  /** Must match the background of the section below, so the cut-off foot merges into it. */
  fillClassName?: string;
}) {
  return (
    <svg viewBox="0 0 1000 240" className={`block w-full ${className}`} aria-hidden="true">
      <text
        x="4"
        y="262"
        textLength="990"
        lengthAdjust="spacingAndGlyphs"
        className={`${fillClassName} font-display`}
        style={{ fontSize: 330, fontWeight: 900 }}
      >
        {word}
      </text>
    </svg>
  );
}
