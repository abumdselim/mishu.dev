/* ==================================================================
   VENTURE MARKS
   Real venture logos (served from /public/ventures) with a
   hand-drawn SVG mark and a typographic monogram as fallbacks.
   ================================================================== */

export type MarkId = "intactic";

export const markRegistry: Record<MarkId, string> = {
  // Intactic — an "I" beam: intent, infrastructure, iteration
  intactic:
    "M8 5.5h8M8 18.5h8M12 5.5v13",
};

/* Venture slug -> official logo image (square tile, from the venture's own site) */
export const logoRegistry: Record<string, string> = {
  "intactic-group": "/ventures/ig.png",
  intactic: "/ventures/intactic.png",
  chattametro: "/ventures/chattametro.png",
  shamlai: "/ventures/shamlai.png",
};

export function logoForSlug(slug: string): string | null {
  return logoRegistry[slug] ?? null;
}

export function BrandMark({
  id,
  size = 24,
  className,
}: {
  id: MarkId;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-hidden="true"
      className={"shrink-0 " + (className ?? "")}
    >
      <path d={markRegistry[id]} />
    </svg>
  );
}

/* Venture slug -> bespoke mark id, or null when only the monogram applies */
export function markForSlug(slug: string): MarkId | null {
  return slug in markRegistry ? (slug as MarkId) : null;
}

/* Typographic monogram — initials set in the site's display face,
   scaled to sit comfortably beside the hand-drawn marks. */
export function MonogramMark({
  name,
  size = 24,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "·";

  return (
    <span
      aria-hidden="true"
      style={{ fontSize: Math.round(size * 0.75) }}
      className={
        "shrink-0 font-display font-semibold uppercase leading-none tracking-tight " +
        (className ?? "")
      }
    >
      {initials}
    </span>
  );
}

/* Venture mark: the official logo image when available, then the
   bespoke SVG, then the typographic monogram */
export function VentureMark({
  slug,
  name,
  size = 24,
  className,
}: {
  slug: string;
  name: string;
  size?: number;
  className?: string;
}) {
  const logo = logoForSlug(slug);
  if (logo) {
    return (
      <img
        src={logo}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        aria-hidden="true"
        className={
          "shrink-0 rounded-[6px] object-cover " + (className ?? "")
        }
      />
    );
  }
  const mark = markForSlug(slug);
  if (mark) {
    return <BrandMark id={mark} size={size} className={className} />;
  }
  return <MonogramMark name={name} size={size} className={className} />;
}
