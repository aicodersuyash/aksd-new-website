import { MotionProvider } from "@/components/ui/MotionProvider";
import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { ResultLookup } from "./ResultLookup";

// Individual results are private, so this page is kept out of search results.
export const metadata: Metadata = {
  title: "Exam results",
  description: "Check Term 1, Term 2 and Annual exam results with the roll number and father's name.",
  alternates: { canonical: "/results" },
  openGraph: og("/results"),
  robots: { index: false, follow: true },
};

export default function ResultsPage() {
  return (
    <>
      <PageHero title="Exam results" intro="Choose the exam and class, then enter the roll number and the father's first name as written on the report card." crumbs={[{ href: "/results", label: "Results" }]} />
      <Section>
        <div className="max-w-4xl">
          <MotionProvider><ResultLookup /></MotionProvider>
        </div>
      </Section>
    </>
  );
}
