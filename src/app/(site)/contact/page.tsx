import { MotionProvider } from "@/components/ui/MotionProvider";
import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { PlayCircle, Users } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Visit } from "@/components/home/Visit";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact and directions",
  description: `Contact AKSD Residential School: ${site.address.line1}, ${site.address.line2}, ${site.address.region} ${site.address.postalCode}. Phone ${site.phones[0].display}. Open ${site.hours.toLowerCase()}.`,
  alternates: { canonical: "/contact" },
  openGraph: og("/contact"),
};

export default function ContactPage() {
  return (
    <>
      <PageHero title="Contact and directions" intro="Call, write, or come and see the campus. The office is open every day." crumbs={[{ href: "/contact", label: "Contact" }]} />
      <Visit />
      <Section title="Send a message" intro="For admissions, please use the admission enquiry form instead so we have the details we need.">
        <div className="grid items-start gap-10 lg:grid-cols-[1.6fr_1fr]">
          <MotionProvider><EnquiryForm kind="contact" /></MotionProvider>
          <Reveal delay={0.1}>
            <h3 className="text-[1.2rem]">Follow the school</h3>
            <p className="mt-1 text-ink-2">Events, celebrations and announcements.</p>
            <ul className="mt-4 space-y-2">
              <li><a href={site.social.youtube} target="_blank" rel="noopener" className="inline-flex items-center gap-2.5 font-semibold hover:text-action"><PlayCircle aria-hidden size={20} className="text-action" /> YouTube: @aksdrs</a></li>
              <li><a href={site.social.facebook} target="_blank" rel="noopener" className="inline-flex items-center gap-2.5 font-semibold hover:text-action"><Users aria-hidden size={20} className="text-brand-2" /> Facebook: aksdrs</a></li>
            </ul>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
