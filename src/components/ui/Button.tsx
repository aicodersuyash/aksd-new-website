import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "ghost" | "line";
const styles: Record<Variant, string> = {
  primary: "bg-action text-white hover:bg-action-2 shadow-[0_6px_20px_-8px_rgba(198,40,40,.7)]",
  ghost: "border-2 border-white/70 text-white hover:bg-white/10 backdrop-blur-sm",
  line: "border-2 border-brand text-brand hover:bg-brand hover:text-white",
};

export function Button({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link
      {...props}
      className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-sm px-5 py-3.5 font-semibold leading-none transition-[background,color,transform] duration-200 active:scale-[.98] ${styles[variant]} ${className}`}
    >
      {/* light sweep on hover */}
      <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/20 opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
      <span className="relative">{props.children}</span>
    </Link>
  );
}

export function TextLink({ className = "", ...props }: ComponentProps<typeof Link>) {
  return <Link {...props} className={`font-semibold text-action underline decoration-1 underline-offset-4 hover:decoration-2 ${className}`} />;
}
