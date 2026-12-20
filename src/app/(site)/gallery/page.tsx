import { MotionProvider } from "@/components/ui/MotionProvider";
import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { TextLink } from "@/components/ui/Button";
import { GalleryGrid } from "./GalleryGrid";
import { getCloudPhotos } from "@/lib/gallery";
import hero from "@public/images/events/aksd-independence-day-2024.jpg";

export const metadata: Metadata = {
  title: "Photo gallery",
  description: "Photos of AKSD Residential School, Deoghar: the campus at the foot of Trikut Pahar, assemblies, Independence Day, Yoga Day, sports and celebrations.",
  alternates: { canonical: "/gallery" },
  openGraph: og("/gallery"),
};

export default async function GalleryPage() {
  const cloud = await getCloudPhotos();
  return (
    <>
      <PageHero title="Photo gallery" intro="Everyday school life, celebrations and the campus." crumbs={[{ href: "/gallery", label: "Gallery" }]} image={hero} imageAlt="Independence Day celebration at AKSD" />
      <Section>
        <MotionProvider><GalleryGrid cloud={cloud} /></MotionProvider>
        <p className="mt-10 text-ink-2">More on video: see the campus tour and celebrations on the <TextLink href="/campus-life">Campus life</TextLink> page.</p>
      </Section>
    </>
  );
}

// Rebuild this page in the background at most every 3600 seconds (and at once after a dashboard edit).
export const revalidate = 3600;
