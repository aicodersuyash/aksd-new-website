import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Paperclip } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/JsonLd";
import { formatDate, getAllNotices, getNotice, tagLabel } from "@/lib/notices";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const all = await getAllNotices();
  return all.length ? all.map((n) => ({ id: n.id })) : [{ id: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/notices/[id]">): Promise<Metadata> {
  const { id } = await params;
  const n = await getNotice(id);
  if (!n) return { title: "Notice not found", robots: { index: false } };
  return {
    title: n.title,
    description: (n.desc || n.title).slice(0, 155),
    alternates: { canonical: `/notices/${n.id}` },
    openGraph: og(`/notices/${n.id}`, { type: "article", title: n.title, description: n.desc }),
  };
}

export default async function NoticePage({ params }: PageProps<"/notices/[id]">) {
  const { id } = await params;
  const n = await getNotice(id);
  if (!n) notFound();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: n.title,
          description: n.desc,
          datePublished: n.createdAt ?? n.date,
          author: { "@type": "Organization", name: site.name, url: site.url },
          publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${site.url}/images/brand/aksd-logo.jpg` } },
          mainEntityOfPage: `${site.url}/notices/${n.id}`,
        }}
      />
      <PageHero title={n.title} crumbs={[{ href: "/notices", label: "Notices" }, { href: `/notices/${n.id}`, label: n.title }]}>
        <p className="rise rise-2 mt-4 text-[#d6dfee]">{tagLabel[n.tag]}{n.date ? `, ${formatDate(n.date)}` : ""}</p>
      </PageHero>
      <Section tone="white">
        <article className="max-w-[68ch] text-[1.12rem]">
          {n.desc ? <p>{n.desc}</p> : <p className="text-ink-2">No further details were posted with this notice.</p>}
          {n.fileUrl && (
            <a href={n.fileUrl} target="_blank" rel="noopener" data-track="file_download" className="mt-6 inline-flex items-center gap-2 rounded-sm border border-line px-4 py-3 font-semibold text-brand hover:border-brand">
              <Paperclip aria-hidden size={18} /> {n.fileName || "Open attachment"}
            </a>
          )}
          <div className="mt-10"><Button href="/notices" variant="line">All notices</Button></div>
        </article>
      </Section>
    </>
  );
}

// Rebuild this page in the background at most every 300 seconds (and at once after a dashboard edit).
export const revalidate = 300;
