export function RivetMark({ size = 30, reversed = false }: { size?: number; reversed?: boolean }) {
  const tile = reversed ? "#FF8A4C" : "var(--rivet-tile, #141C2E)";
  const brackets = reversed ? "#141C2E" : "var(--rivet-ink, #FF8A4C)";
  const dot = reversed ? "#141C2E" : "var(--rivet-dot, #F6F4EF)";

  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" className="rivet-mark">
      <rect width="96" height="96" rx="22" fill={tile} />
      <path d="M36 30L18 48L36 66M60 30L78 48L60 66" fill="none" stroke={brackets} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="48" cy="48" r="7" fill={dot} />
    </svg>
  );
}
