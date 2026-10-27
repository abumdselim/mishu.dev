/* ==================================================================
   BESPOKE BRAND MARKS
   Hand-drawn monochrome SVG logos for ventures, plus a typographic
   monogram fallback for ventures without a bespoke mark.
   All marks: 24x24 grid, 1.7 stroke, currentColor — one family.
   ================================================================== */

export type MarkId = "intactic";

export const markRegistry: Record<MarkId, string> = {
  // Intactic — an "I" beam: intent, infrastructure, iteration
  intactic:
    "M8 5.5h8M8 18.5h8M12 5.5v13",
};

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

/* Venture mark: the bespoke SVG when the slug has one, the monogram otherwise */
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
  const mark = markForSlug(slug);
  if (mark) {
    return <BrandMark id={mark} size={size} className={className} />;
  }
  return <MonogramMark name={name} size={size} className={className} />;
}
