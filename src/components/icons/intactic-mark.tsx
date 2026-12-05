/* ==================================================================
   INTACTIC BRAND MARK
   Exact geometry from the official Intactic logo SVG (supplied by
   the founder, zip export — /public/ventures/intactic-logo.svg).
   The icon is a single connected pinwheel path; it is reproduced
   verbatim so any animation stays on-brand.
   ================================================================== */

/** Official Intactic icon path (single connected outline, y: 0–1000, x: 0–910.21) */
export const INTACTIC_ICON_PATH =
  "M0 89.49H218.86V259.44A33.38 33.38 0 0 0 252.24 292.82H537.36A33.38 33.38 0 0 0 570.74 259.44V0H883.41V309.04H621.59A33.38 33.38 0 0 0 588.2 342.43V627.33A33.38 33.38 0 0 0 621.59 660.71H910.21V1000H570.74V708.03A33.38 33.38 0 0 0 537.36 674.65H252.24A33.38 33.38 0 0 0 218.86 708.03V818.35H60.41V660.71H170.81A33.38 33.38 0 0 0 204.2 627.33V342.43A33.38 33.38 0 0 0 170.81 309.04H0Z";

/** Icon viewBox: geometry bounds plus breathing room for the draft stroke */
export const INTACTIC_ICON_VIEWBOX = "-24 -24 958.21 1048";

/* Static mark — inherits color via currentColor (works on any surface) */
export function IntacticIconMark({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox={INTACTIC_ICON_VIEWBOX}
      width={size}
      height={size}
      role="img"
      aria-label="Intactic"
      className={"shrink-0 " + (className ?? "")}
    >
      <path d={INTACTIC_ICON_PATH} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
