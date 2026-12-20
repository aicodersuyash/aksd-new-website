import { MotionProvider } from "@/components/ui/MotionProvider";
import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { getAllNotices } from "@/lib/notices";
import { NoticeBoard } from "./NoticeBoard";

export const metadata: Metadata = {
  title: "Notices and announcements",
  description: "Official notices from AKSD Residential School, Deoghar: holidays, examinations, results, events and admissions.",
  alternates: { canonical: "/notices" },
  openGraph: og("/notices"),
};

async function Board() {
  const notices = await getAllNotices();
  return <MotionProvider><NoticeBoard notices={notices} /></MotionProvider>;
}

export default function NoticesPage() {
  return (
    <>
      <PageHero title="Notices" intro="Holidays, examinations, results and events, posted by the school office." crumbs={[{ href: "/notices", label: "Notices" }]} />
      <Section tone="white">
        <Suspense fallback={<p className="text-ink-2">Loading notices…</p>}>
          <Board />
        </Suspense>
      </Section>
    </>
  );
}

// Rebuild this page in the background at most every 300 seconds (and at once after a dashboard edit).
export const revalidate = 300;
