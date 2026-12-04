/**
 * A word set edge to edge in heavy display type, with its foot cut off so it
 * merges into the dark section that follows (the signature of the hero).
 */
export function GiantWord({ word, className = "" }: { word: string; className?: string }) {
  return (
    <svg viewBox="0 0 1000 240" className={`block w-full ${className}`} aria-hidden="true">
      <text
        x="4"
        y="262"
        textLength="990"
        lengthAdjust="spacingAndGlyphs"
        className="fill-ink font-display"
        style={{ fontSize: 330, fontWeight: 900 }}
      >
        {word}
      </text>
    </svg>
  );
}
