import { Hero } from "@/components/home/Hero";
import { AdmissionsNotices } from "@/components/home/AdmissionsNotices";
import { About } from "@/components/home/About";
import { CampusLife } from "@/components/home/CampusLife";
import { Leaders } from "@/components/home/Leaders";
import { Journey } from "@/components/home/Journey";
import { Visit } from "@/components/home/Visit";
import type { Metadata } from "next";
import { schoolJsonLd, websiteJsonLd } from "@/lib/schema";
import { og } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "AKSD Residential School, Deoghar | Nursery to Class 10" },
  description: `JAC-affiliated day and residential school in Deoghar, Jharkhand, for Nursery to Class 10, near Trikut Pahar. Admissions open for ${site.admissionSession}.`,
  alternates: { canonical: "/" },
  openGraph: og("/", { title: "AKSD Residential School, Deoghar" }),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([schoolJsonLd(), websiteJsonLd()]).replace(/</g, "\\u003c") }} />
      <Hero />
      <AdmissionsNotices />
      <About />
      <CampusLife />
      <Leaders />
      <Journey />
      <Visit />
    </>
  );
}

// Rebuild this page in the background at most every 300 seconds (and at once after a dashboard edit).
export const revalidate = 300;
