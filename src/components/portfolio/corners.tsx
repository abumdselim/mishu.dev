/* Registration crosshairs — technical-drawing corner marks */
export function Corners({ inset = "-11px" }: { inset?: string }) {
  const pos = [
    "left-0 top-0",
    "right-0 top-0",
    "left-0 bottom-0",
    "right-0 bottom-0",
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      {pos.map((p) => (
        <span
          key={p}
          style={{ inset }}
          className={`absolute ${p} grid size-[22px] place-items-center font-mono text-[13px] leading-none text-foreground/35 select-none`}
        >
          +
        </span>
      ))}
    </div>
  );
}

/* Status stamp — outlined, uppercase, letterpressed feel */
export function Stamp({
  children,
  active = false,
}: {
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2 border border-foreground/30 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/70">
      <span className="relative flex size-1.5" aria-hidden="true">
        {active ? (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-foreground opacity-50" />
        ) : null}
        <span
          className={
            "relative inline-flex size-1.5 rounded-full " +
            (active ? "bg-foreground" : "bg-foreground/40")
          }
        />
      </span>
      {children}
    </span>
  );
}
