import { MotionProvider } from "@/components/ui/MotionProvider";
import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Image from "next/image";
import { FileText, Phone } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import { TextLink } from "@/components/ui/Button";
import { admissionDocuments, admissionSteps } from "@/lib/admissions";
import { site } from "@/lib/site";
import hero from "@public/images/events/aksd-prayer-assembly.jpg";
import gate from "@public/images/campus/aksd-school-entrance-gate.jpg";

export const metadata: Metadata = {
  title: `Admissions ${site.admissionSession}`,
  description: `Admissions open for ${site.admissionSession} at AKSD Residential School, Deoghar: ${site.classes}, day scholar or hostel. Steps, documents and enquiry form.`,
  alternates: { canonical: "/admissions" },
  openGraph: og("/admissions"),
};

export default function AdmissionsPage() {
  return (
    <>
      <PageHero
        title={`Admissions ${site.admissionSession}`}
        intro={`Admissions are open from ${site.classes}, for day scholars and residential students. Send an enquiry and the office will call you back.`}
        crumbs={[{ href: "/admissions", label: "Admissions" }]}
        image={hero}
        imageAlt="Students at the morning prayer assembly"
      >
        <a href="#enquiry" className="rise rise-2 mt-8 inline-flex rounded-sm bg-action px-5 py-3.5 font-semibold leading-none text-white transition-colors hover:bg-action-2">Send an enquiry</a>
      </PageHero>

      <Section tone="white" title="How admission works" intro="Three steps, all done at the school office.">
        <ol className="grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-3">
          {admissionSteps.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 0.08} className="relative bg-white p-6">
              <span className="font-display text-[2.4rem] leading-none text-accent-ink">{i + 1}</span>
              <h3 className="mt-3 text-[1.15rem]">{s.t}</h3>
              <p className="mt-1.5 text-ink-2">{s.d}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <h2 className="h2-size">What to bring</h2>
            <ul className="mt-6">
              {admissionDocuments.map((d) => (
                <li key={d} className="flex items-start gap-3 border-t border-line py-3.5 last:border-b">
                  <FileText aria-hidden size={20} className="mt-0.5 shrink-0 text-brand" />
                  {d}
                </li>
              ))}
            </ul>
            <h2 className="h2-size mt-12">Day scholar or residential</h2>
            <p className="lede mt-3">
              Day scholars travel on the school buses or come with family. Residential students live on campus in separate boys&apos; and girls&apos; hostels, with meals in the school dining hall.{" "}
              <TextLink href="/facilities">See the facilities</TextLink>
            </p>
            <p className="mt-6"><TextLink href="/fees">See the fee structure for {site.admissionSession}</TextLink></p>
            <h2 className="h2-size mt-12">Leaving the school</h2>
            <p className="mt-3 text-ink-2">A transfer certificate (TC) is issued 15 days after the written request, once all school dues are paid.</p>
          </Reveal>
          <ImageReveal className="aspect-[4/3] rounded-sm" delay={0.1}>
            <Image src={gate} alt="The AKSD school entrance gate" placeholder="blur" sizes="(min-width:1024px) 560px, 100vw" className="h-full w-full object-cover" />
          </ImageReveal>
        </div>
      </Section>

      <Section id="enquiry" tone="white" title="Admission enquiry" intro="Tell us about your child and the office will call you back.">
        <div className="grid items-start gap-10 lg:grid-cols-[1.6fr_1fr]">
          <MotionProvider><EnquiryForm kind="admission" /></MotionProvider>
          <Reveal delay={0.1} className="rounded-sm bg-brand p-7 text-white">
            <p className="font-display text-[1.4rem]">Prefer to talk?</p>
            <p className="mt-1 text-[#d6dfee]">{site.hours}</p>
            <ul className="mt-5 space-y-3">
              {site.phones.map((p) => (
                <li key={p.tel}>
                  <a href={`tel:${p.tel}`} data-track="phone_click" className="flex items-center gap-3 font-semibold hover:text-highlight">
                    <Phone aria-hidden size={18} className="text-highlight" /> {p.display}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
