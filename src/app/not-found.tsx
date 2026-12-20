import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";
import { Button } from "@/components/ui/Button";
import { nav, quickLinks } from "@/lib/site";

export default function NotFound() {
  return (
    <SiteChrome>
    <section className="wrap py-24 md:py-32">
      <p className="font-display text-[5rem] leading-none text-accent-ink">404</p>
      <h1 className="mt-4 text-[clamp(2rem,4vw,3rem)]">This page isn&apos;t here</h1>
      <p className="lede mt-3 max-w-[52ch]">The link may be old, or the page may have moved when the website was rebuilt. These pages can help.</p>
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
        {[...nav, ...quickLinks, { href: "/admissions", label: "Admissions" }].map((l) => (
          <li key={l.href}><Link href={l.href} className="font-semibold text-brand underline underline-offset-4 hover:text-action">{l.label}</Link></li>
        ))}
      </ul>
      <Button href="/" className="mt-10">Go to the homepage</Button>
    </section>
    </SiteChrome>
  );
}
