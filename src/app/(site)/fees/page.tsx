import type { Metadata } from "next";
import Image from "next/image";
import { Phone } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Button, TextLink } from "@/components/ui/Button";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import { hostelCharges, rupees, schoolCharges, total, tuition, type Charge } from "@/lib/fees";
import { og } from "@/lib/seo";
import { site } from "@/lib/site";
import grounds from "@public/images/campus/aksd-school-building-and-ground.jpg";

export const metadata: Metadata = {
  title: `Fee structure ${site.admissionSession}`,
  description: `School fees at AKSD Residential School, Deoghar for ${site.admissionSession}: monthly tuition for ${site.classes}, admission and yearly charges, and hostel fees.`,
  alternates: { canonical: "/fees" },
  openGraph: og("/fees"),
};

const th = "border-b-2 border-brand pb-2.5 text-left text-[.95rem] font-semibold text-ink-2";
const amountCell = "py-3 text-right font-semibold tabular-nums whitespace-nowrap";

function ChargeTable({ label, charges }: { label: string; charges: Charge[] }) {
  return (
    <table className="w-full border-collapse">
      <caption className="sr-only">{label}</caption>
      <thead>
        <tr>
          <th scope="col" className={th}>Charge</th>
          <th scope="col" className={`${th} text-right!`}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {charges.map((c) => (
          <tr key={c.item} className="border-b border-line">
            <th scope="row" className="py-3 pr-4 text-left font-normal">
              {c.item}
              <span className="block text-[.92rem] leading-snug text-ink-2">{c.when}</span>
            </th>
            <td className={amountCell}>{rupees(c.amount)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" className="py-4 pr-4 text-left font-semibold text-brand">Total of these charges in the first year</th>
          <td className="py-4 text-right font-display text-[1.5rem] font-semibold tabular-nums text-brand">{rupees(total(charges))}</td>
        </tr>
      </tfoot>
    </table>
  );
}

export default function FeesPage() {
  return (
    <>
      <PageHero
        title="Fee structure"
        intro={`For the ${site.admissionSession} session: tuition for ${site.classes}, admission and yearly charges, and hostel fees.`}
        crumbs={[{ href: "/admissions", label: "Admissions" }, { href: "/fees", label: "Fee structure" }]}
      />

      <Section tone="white">
        <div className="grid items-start gap-x-16 gap-y-16 lg:grid-cols-2">
          <div>
            <h2 className="h2-size">Monthly tuition</h2>
            <table className="mt-6 w-full border-collapse">
              <caption className="sr-only">Monthly tuition by class</caption>
              <thead>
                <tr>
                  <th scope="col" className={th}>Class</th>
                  <th scope="col" className={`${th} text-right!`}>Per month</th>
                </tr>
              </thead>
              <tbody>
                {tuition.map((t) => (
                  <tr key={t.name} className="border-b border-line">
                    <th scope="row" className="py-3 pr-4 text-left font-normal">{t.name}</th>
                    <td className={amountCell}>{rupees(t.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h2 className="h2-size">Admission and yearly charges</h2>
            <p className="mt-3 mb-6 text-ink-2">Monthly tuition is separate from these charges.</p>
            <ChargeTable label="Admission and yearly charges" charges={schoolCharges} />
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="h2-size">Hostel fees</h2>
            <p className="mt-3 mb-6 text-ink-2">
              For residential students, who live on campus in separate boys&apos; and girls&apos; hostels. The hostel charge includes tuition, so residential students don&apos;t pay monthly tuition. <TextLink href="/facilities">See the facilities</TextLink>
            </p>
            <ChargeTable label="Hostel fees" charges={hostelCharges} />
          </div>
          <ImageReveal className="aspect-[4/3] rounded-sm">
            <Image src={grounds} alt="AKSD school buildings and the open ground with the Trikut hills behind" placeholder="blur" sizes="(min-width:1024px) 560px, 100vw" className="h-full w-full object-cover" />
          </ImageReveal>
        </div>
      </Section>

      <Section tone="white" title="Questions about fees?" intro="Call the office or send an admission enquiry, and we will explain what applies to your child.">
        <Reveal className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <Button href="/admissions#enquiry">Send an enquiry</Button>
          {site.phones.map((p) => (
            <a key={p.tel} href={`tel:${p.tel}`} data-track="phone_click" className="inline-flex items-center gap-2.5 font-semibold text-brand hover:underline">
              <Phone aria-hidden size={18} /> {p.display}
            </a>
          ))}
        </Reveal>
      </Section>
    </>
  );
}
