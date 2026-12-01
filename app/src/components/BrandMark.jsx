import { useId } from "react";

// Brand mark, also used as the favicon (public/favicon.svg).
const DARK = {"B": "#1D6A73", "S": "#C9A45C", "W": "#FAF7F1"};
const LIGHT = {"B": "#2B8590", "S": "#C9A45C", "W": "#FAF7F1"};

export default function BrandMark({ light, className = "h-9 w-9" }) {
  const c = light ? LIGHT : DARK;
  const id = `m${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
<path d="M6 62V30a26 26 0 0 1 52 0v32z" fill={c.B} />
<circle cx="32" cy="36" r="10" fill={c.S} />
<path d="M6 44c6.5-4.5 13-4.5 19.5 0s13 4.5 19.5 0 9-3.5 13-1V62H6z" fill={c.W} />
<path d="M8 53c6-4 12-4 18 0s12 4 18 0 8-3.2 12-1" fill="none" stroke={c.B} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
