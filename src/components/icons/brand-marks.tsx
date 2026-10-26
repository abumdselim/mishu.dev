/* ==================================================================
   BESPOKE BRAND MARKS
   Hand-drawn monochrome SVG logos for ventures & projects.
   All marks: 24x24 grid, 1.7 stroke, currentColor — one family.
   ================================================================== */

export type MarkId =
  | "intactic"
  | "loopcart"
  | "craftbase"
  | "pulse"
  | "ledgerly"
  | "shipmate"
  | "insight"
  | "relay"
  | "gridframe";

export const markRegistry: Record<MarkId, string> = {
  // Intactic — an "I" beam: intent, infrastructure, iteration
  intactic:
    "M8 5.5h8M8 18.5h8M12 5.5v13",
  // LoopCart — two interlocked loops, cart dot
  loopcart:
    "M9.2 8.2a5 5 0 1 0 0 7.6 5 5 0 0 0 0-7.6Zm5.6 0a5 5 0 1 1 0 7.6 5 5 0 0 1 0-7.6ZM12 10.4l1.6 1.6L12 13.6l-1.6-1.6z",
  // Craftbase — stacked foundation layers
  craftbase:
    "M12 3.5 20 8l-8 4.5L4 8l8-4.5ZM4 12.2l8 4.5 8-4.5M4 16.4l8 4.5 8-4.5",
  // Pulse — heartbeat in a ring
  pulse:
    "M12 3.2a8.8 8.8 0 1 0 0 17.6 8.8 8.8 0 0 0 0-17.6ZM5.5 12h3l1.6-3.4 2.6 6.8 1.8-3.4h4",
  // Ledgerly — balanced ledger lines
  ledgerly:
    "M4.5 7h15M4.5 12h9M4.5 17h15M17.5 9.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z",
  // Shipmate — container with lift arrow
  shipmate:
    "M4.5 10.5 12 5.5l7.5 5v8h-15v-8ZM12 16v-6m0 0-2.4 2.4M12 10l2.4 2.4",
  // Insight — aperture of three blades
  insight:
    "M12 3.2a8.8 8.8 0 1 0 0 17.6 8.8 8.8 0 0 0 0-17.6Zm7.6 6.2-9.9 5.7m9.9-5.7a8.8 8.8 0 0 0-4-4.9M6.9 18.9l5.1-9m-9.6-.8 10.2 1.8",
  // Relay — broadcast signal from a node
  relay:
    "M12 13.6a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2ZM7.8 8.4a6.6 6.6 0 0 0-1.4 7.4M16.2 8.4a6.6 6.6 0 0 1 1.4 7.4M5.1 5.6a10.6 10.6 0 0 0-2 11.9M18.9 5.6a10.6 10.6 0 0 1 2 11.9M12 13.6V20",
  // Gridframe — 2x2 grid, one live cell
  gridframe:
    "M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6zM13.5 13.5h6v6h-6zm0 0 6 6m0-6-6 6",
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

/* Venture/project slug -> mark id mapping */
export function markForSlug(slug: string): MarkId {
  return (slug in markRegistry ? slug : "gridframe") as MarkId;
}
