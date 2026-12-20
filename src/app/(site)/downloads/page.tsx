import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { Download as DownloadIcon, FileText, FolderOpen } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { getDownloads, type Download } from "@/lib/downloads";
import { formatDate } from "@/lib/notices";

export const metadata: Metadata = {
  title: "Downloads",
  description: "Forms, the school calendar, book lists and circulars from AKSD Residential School, Deoghar.",
  alternates: { canonical: "/downloads" },
  openGraph: og("/downloads"),
};

export default async function DownloadsPage() {
  const files = await getDownloads();
  const groups = files.reduce<Record<string, Download[]>>((acc, f) => ((acc[f.category] ??= []).push(f), acc), {});
  return (
    <>
      <PageHero title="Downloads" intro="Forms, calendars, book lists and circulars." crumbs={[{ href: "/downloads", label: "Downloads" }]} />
      <Section tone="white">
        {files.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-sm border border-dashed border-line p-10 text-center">
            <FolderOpen aria-hidden size={40} strokeWidth={1.5} className="mx-auto mb-4 text-brand" />
            <h2 className="text-[1.4rem]">No files yet</h2>
            <p className="mt-2 text-ink-2">The office will post forms and circulars here. Notices with attachments are already on the notice board.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button href="/notices">Open the notice board</Button>
              <Button href="/contact" variant="line">Ask the office</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(groups).map(([cat, list]) => (
              <Reveal key={cat}>
                <h2 className="text-[1.5rem]">{cat}</h2>
                <ul className="mt-4 border-t border-line">
                  {list.map((f) => (
                    <li key={f.id} className="border-b border-line">
                      <a href={f.fileUrl} target="_blank" rel="noopener" data-track="file_download" className="group flex items-center gap-4 py-4">
                        <FileText aria-hidden size={22} className="shrink-0 text-brand" />
                        <span className="min-w-0 flex-1">
                          <b className="block font-semibold transition-colors group-hover:text-action">{f.title}</b>
                          <span className="text-[.92rem] text-ink-2">
                            {[f.fileName, f.sizeKb ? `${f.sizeKb >= 1024 ? `${(f.sizeKb / 1024).toFixed(1)} MB` : `${f.sizeKb} KB`}` : "", f.publishedAt ? formatDate(f.publishedAt) : ""].filter(Boolean).join(", ")}
                          </span>
                        </span>
                        <DownloadIcon aria-hidden size={20} className="shrink-0 text-ink-2 transition-colors group-hover:text-action" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}

// Rebuild this page in the background at most every 3600 seconds (and at once after a dashboard edit).
export const revalidate = 3600;
