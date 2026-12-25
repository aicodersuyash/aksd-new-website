import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { og } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { formatNewsDate, getAllNews, type NewsItem } from "@/lib/news";

export const metadata: Metadata = {
  title: "News",
  description: "News about AKSD Residential School, Deoghar: stories printed in newspapers and news from the school.",
  alternates: { canonical: "/news" },
  openGraph: og("/news"),
};

function PressCard({ n }: { n: NewsItem }) {
  return (
    <li>
      <Link href={`/news/${n.id}`} className="group block h-full border border-line bg-white transition-colors hover:border-brand">
        {n.image && (
          <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-paper">
            <Image src={n.image} alt={`Newspaper clipping: ${n.title}`} fill unoptimized sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" className="object-cover object-top" />
          </div>
        )}
        <div className="p-5">
          <p className="text-[.95rem] text-ink-2"><span className="font-semibold text-accent-ink">{n.source}</span>{n.date ? `, ${formatNewsDate(n.date)}` : ""}</p>
          <h3 className="mt-1.5 text-[1.2rem] leading-snug font-semibold transition-colors group-hover:text-action">{n.title}</h3>
          {n.summary && <p className="mt-2 line-clamp-3 text-ink-2">{n.summary}</p>}
        </div>
      </Link>
    </li>
  );
}

function SchoolStory({ n }: { n: NewsItem }) {
  return (
    <li className="border-t border-line">
      <Link href={`/news/${n.id}`} className={`group grid gap-5 py-6 ${n.image ? "sm:grid-cols-[220px_1fr]" : ""}`}>
        {n.image && (
          <div className="relative aspect-[3/2] overflow-hidden bg-paper">
            <Image src={n.image} alt="" fill unoptimized sizes="220px" className="object-cover" />
          </div>
        )}
        <div>
          <p className="text-ink-2">{formatNewsDate(n.date)}</p>
          <h3 className="mt-1 text-[1.25rem] leading-snug font-semibold transition-colors group-hover:text-action">{n.title}</h3>
          {(n.summary || n.body) && <p className="mt-2 line-clamp-3 max-w-[68ch] text-ink-2">{n.summary || n.body}</p>}
        </div>
      </Link>
    </li>
  );
}

export default async function NewsPage() {
  const all = await getAllNews();
  const press = all.filter((n) => n.kind === "press");
  const school = all.filter((n) => n.kind === "school");
  return (
    <>
      <PageHero title="News" intro="Stories about the school printed in newspapers, and news from the school itself." crumbs={[{ href: "/news", label: "News" }]} />
      {all.length === 0 && (
        <Section tone="white">
          <p className="rounded-sm border border-dashed border-line p-8 text-ink-2">No news has been posted yet. Please check again soon.</p>
        </Section>
      )}
      {press.length > 0 && (
        <Section id="newspapers" tone="white" title="In the newspapers" intro="Clippings of stories about AKSD, with the name of the paper and the date it was printed.">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{press.map((n) => <PressCard key={n.id} n={n} />)}</ul>
        </Section>
      )}
      {school.length > 0 && (
        <Section id="school-news" title="School news" intro="Events, visits and updates, written by the school.">
          <ul className="border-b border-line">{school.map((n) => <SchoolStory key={n.id} n={n} />)}</ul>
        </Section>
      )}
    </>
  );
}

// Rebuild this page in the background at most every 300 seconds (and at once after a dashboard edit).
export const revalidate = 300;
