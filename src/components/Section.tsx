import { Reveal } from "./ui/Reveal";

export function Section({ id, title, intro, children, tone = "paper", className = "" }: { id?: string; title?: string; intro?: React.ReactNode; children?: React.ReactNode; tone?: "paper" | "white"; className?: string }) {
  return (
    <section id={id} className={`py-20 ${tone === "white" ? "bg-white" : ""} ${className}`}>
      <div className="wrap">
        {(title || intro) && (
          <Reveal className="mb-10 max-w-[68ch]">
            {title && <h2 className="h2-size">{title}</h2>}
            {intro && <div className="lede mt-3">{intro}</div>}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
