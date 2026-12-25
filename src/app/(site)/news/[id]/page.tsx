import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { og } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/JsonLd";
import { formatNewsDate, getAllNews, getNewsItem } from "@/lib/news";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const all = await getAllNews();
  return all.length ? all.map((n) => ({ id: n.id })) : [{ id: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/news/[id]">): Promise<Metadata> {
  const { id } = await params;
  const n = await getNewsItem(id);
  if (!n) return { title: "Story not found", robots: { index: false } };
  const description = (n.summary || n.body || n.title).slice(0, 155);
  return {
    title: n.title,
    description,
    alternates: { canonical: `/news/${n.id}` },
    openGraph: og(`/news/${n.id}`, { type: "article", title: n.title, description }),
  };
}

export default async function NewsStoryPage({ params }: PageProps<"/news/[id]">) {
  const { id } = await params;
  const n = await getNewsItem(id);
  if (!n) notFound();
  const press = n.kind === "press";
  const paragraphs = (n.body ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": press ? "NewsArticle" : "Article",
          headline: n.title,
          description: n.summary,
          datePublished: n.date,
          ...(n.image ? { image: `${site.url}${n.image}` } : {}),
          ...(press
            ? { publisher: { "@type": "Organization", name: n.source }, about: { "@type": "School", name: site.name } }
            : { author: { "@type": "Organization", name: site.name, url: site.url } }),
          mainEntityOfPage: `${site.url}/news/${n.id}`,
        }}
      />
      <PageHero title={n.title} crumbs={[{ href: "/news", label: "News" }, { href: `/news/${n.id}`, label: n.title }]}>
        <p className="rise rise-2 mt-4 text-[#d6dfee]">{press ? `${n.source}${n.date ? `, ${formatNewsDate(n.date)}` : ""}` : formatNewsDate(n.date) || "School news"}</p>
      </PageHero>
      <Section tone="white">
        <article className="max-w-[68ch] text-[1.12rem]">
          {n.summary && <p className="lede">{n.summary}</p>}
          {paragraphs.map((p, i) => <p key={i} className="mt-4 whitespace-pre-line">{p}</p>)}
          {n.image && (
            <figure className="mt-8">
              <a href={n.image} target="_blank" rel="noopener" className="block border border-line bg-paper" title="Open the full-size image">
                <Image src={n.image} alt={press ? `Newspaper clipping from ${n.source}: ${n.title}` : n.title} width={1200} height={1600} unoptimized className="h-auto w-full" />
              </a>
              <figcaption className="mt-2 text-[.95rem] text-ink-2">
                {press ? `Clipping from ${n.source}${n.date ? `, ${formatNewsDate(n.date)}` : ""}. Tap to open full size.` : "Tap to open full size."}
              </figcaption>
            </figure>
          )}
          {n.link && (
            <a href={n.link} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-2 rounded-sm border border-line px-4 py-3 font-semibold text-brand hover:border-brand">
              <ExternalLink aria-hidden size={18} /> {press ? "Read it online" : "More details"}
            </a>
          )}
          <div className="mt-10"><Button href="/news" variant="line">All news</Button></div>
        </article>
      </Section>
    </>
  );
}

// Rebuild this page in the background at most every 300 seconds (and at once after a dashboard edit).
export const revalidate = 300;
