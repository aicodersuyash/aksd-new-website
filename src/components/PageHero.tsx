import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { site } from "@/lib/site";
import { JsonLd } from "./JsonLd";

export type Crumb = { href: string; label: string };

/** Inner-page banner: title, intro, breadcrumbs (visible + Google BreadcrumbList). */
export function PageHero({ title, intro, crumbs, image, imageAlt = "", children }: { title: string; intro?: string; crumbs: Crumb[]; image?: StaticImageData; imageAlt?: string; children?: React.ReactNode }) {
  const all = [{ href: "/", label: "Home" }, ...crumbs];
  return (
    <section className="relative overflow-hidden bg-brand text-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${site.url}${c.href === "/" ? "" : c.href}` })),
        }}
      />
      {image && (
        <>
          <Image src={image} alt={imageAlt} fill preload loading="eager" fetchPriority="high" sizes="100vw" placeholder="blur" className="hero-settle object-cover" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,30,58,.92)_0%,rgba(12,30,58,.75)_50%,rgba(12,30,58,.45)_100%)]" />
        </>
      )}
      <div className="wrap relative pt-10 pb-16 md:pt-14 md:pb-20">
        <nav aria-label="Breadcrumb" className="mb-8 text-[.92rem] text-white/80">
          <ol className="flex flex-wrap items-center gap-1.5">
            {all.map((c, i) => (
              <li key={c.href} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight aria-hidden size={14} className="opacity-60" />}
                {i < all.length - 1 ? <Link href={c.href} className="hover:text-white hover:underline">{c.label}</Link> : <span aria-current="page" className="text-white">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="rise max-w-[22ch] text-[clamp(2.2rem,5vw,3.6rem)] text-white">{title}</h1>
        {intro && <p className="rise rise-2 mt-4 max-w-[60ch] text-[1.15rem] text-[#d6dfee]">{intro}</p>}
        {children}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-highlight" />
    </section>
  );
}
