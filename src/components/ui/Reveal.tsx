// Fades and lifts content in as it scrolls into view, using the browser's
// scroll-driven animations (see .reveal in globals.css). No JavaScript.
type Tag = "div" | "li" | "section";

export function Reveal({ children, delay = 0, className = "", as: C = "div" }: { children: React.ReactNode; delay?: number; className?: string; as?: Tag }) {
  return (
    <C className={`reveal ${className}`} style={delay ? ({ "--stagger": `${Math.round(delay * 100)}%` } as React.CSSProperties) : undefined}>
      {children}
    </C>
  );
}

/** Photo wipes open from the bottom while the image settles from a slight zoom. */
export function ImageReveal({ children, className = "" }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <div className={className}>
      <div className="img-wipe relative h-full w-full overflow-hidden rounded-[inherit]">
        <div className="img-unzoom h-full w-full">{children}</div>
      </div>
    </div>
  );
}
