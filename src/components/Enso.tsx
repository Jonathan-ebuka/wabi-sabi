/** A hand-drawn-feeling ensō circle, left open, with a thin gold kintsugi seam. */
export function Enso({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" fill="none">
      <path
        className="draw"
        pathLength={1}
        d="M150 42 C 122 18, 70 20, 44 52 C 16 86, 26 146, 72 166 C 118 186, 172 160, 178 112 C 182 82, 170 62, 156 52"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        className="draw"
        pathLength={1}
        d="M58 70 L 74 84 L 70 100 L 88 116 L 86 132 L 104 150"
        stroke="var(--kin)"
        opacity="0.45"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
