import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import principal from "@public/images/leaders/madhumala-kumari.jpg";

export const metadata: Metadata = {
  title: "Principal's message",
  description: "A message from Madhumala Kumari, Principal of AKSD Residential School, Deoghar.",
  alternates: { canonical: "/about/principal-message" },
  openGraph: og("/about/principal-message"),
};

// The message text will come from the admin dashboard (Phase 6).
// Until the principal provides it, the page shows her profile only. No text is invented.
const message: string[] = [];

export default function PrincipalMessagePage() {
  return (
    <>
      <PageHero title="Principal's message" crumbs={[{ href: "/about", label: "About us" }, { href: "/about/principal-message", label: "Principal's message" }]} />
      <Section tone="white">
        <div className="grid gap-14 lg:grid-cols-[360px_1fr]">
          <div>
            <ImageReveal className="aspect-[4/5] rounded-sm">
              <Image src={principal} alt="Madhumala Kumari, Principal of AKSD Residential School" placeholder="blur" sizes="360px" className="h-full w-full object-cover object-[50%_30%]" preload loading="eager" fetchPriority="high" />
            </ImageReveal>
            <h2 className="mt-5 text-[1.5rem]">Madhumala Kumari</h2>
            <p className="font-medium text-accent-ink">Principal</p>
            <p className="mt-2 text-ink-2">More than 17 years of teaching and school leadership.</p>
          </div>
          <Reveal className="prose-school self-center">
            {message.length ? (
              message.map((p, i) => <p key={i} className={i === 0 ? "font-display text-[1.5rem] leading-snug text-brand" : ""}>{p}</p>)
            ) : (
              <>
                <p className="font-display text-[1.6rem] leading-snug text-brand">The principal&apos;s message will be published here soon.</p>
                <p className="text-ink-2">In the meantime, families are welcome to meet the principal at the school office, open every day from 7 AM to 6 PM.</p>
                <div className="mt-6 flex flex-wrap gap-3"><Button href="/contact">Contact the office</Button><Button href="/about" variant="line">About the school</Button></div>
              </>
            )}
          </Reveal>
        </div>
      </Section>
    </>
  );
}
