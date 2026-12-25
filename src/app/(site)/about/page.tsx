import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { Journey } from "@/components/home/Journey";
import { Leaders } from "@/components/home/Leaders";
import { site } from "@/lib/site";
import hero from "@public/images/campus/aksd-students-playground-trikut-pahar.jpg";
import grounds from "@public/images/campus/aksd-school-building-and-ground.jpg";
import gate from "@public/images/campus/aksd-school-entrance-gate.jpg";

export const metadata: Metadata = {
  title: "About us",
  description: "How AKSD Residential School, Deoghar began: founded in 2012 by Prof. Palan Kumar Jha, JAC affiliated, on a 3-acre campus near Trikut Pahar.",
  alternates: { canonical: "/about" },
  openGraph: og("/about"),
};


const facts: [string, string][] = [
  ["Full name", site.name],
  ["Established", "29 February 2012"],
  ["Inaugurated", "27 January 2013, by Dr. Khagendra Thakur"],
  ["Managed by", `${site.society} (Reg. No. ${site.societyReg})`],
  ["Board", `Jharkhand Academic Council, JAC code ${site.jacCode}`],
  ["UDISE code", site.udise],
  ["Classes", site.classes],
  ["Type", "Co-educational, day-cum-residential"],
  ["Curriculum", site.curriculum],
  ["Medium", site.medium],
  ["School day", `${site.schoolDay} (changes slightly with the season)`],
  ["Campus", "3 acres, in front of Trikut Pahar"],
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="About AKSD" intro="A co-educational day and residential school in Deoghar, founded in 2012 to give the children of Santhal Pargana a good education close to home." crumbs={[{ href: "/about", label: "About us" }]} image={hero} />

      <Section tone="white">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="prose-school">
            <h2 className="!mt-0">How the school began</h2>
            <p>Prof. Palan Kumar Jha spent 36 years teaching, including more than ten at LDSAS College. He founded Anil Kumar Shakuntala Devi Residential School on 29 February 2012 with one aim: children in this region should not have to leave home to get a good education.</p>
            <p>The school was inaugurated on 27 January 2013 by the Hindi critic and poet Dr. Khagendra Thakur. Its first batch sat the JAC Class 8 board examination in 2017.</p>
            <p>Today AKSD teaches Nursery to Class 10, following the NCERT pattern in English medium, to day scholars and to boarders who live in separate boys&apos; and girls&apos; hostels on campus.</p>
          </Reveal>
          <ImageReveal className="aspect-[4/3] rounded-sm">
            <Image src={grounds} alt="AKSD school buildings and the open ground with the Trikut hills behind" placeholder="blur" sizes="(min-width:1024px) 560px, 100vw" className="h-full w-full object-cover" />
          </ImageReveal>
        </div>
      </Section>

      {/* Biography from published sources; the guru and disciple bond is the family's own account (Dec 2026). */}
      <Section>
        <Reveal className="prose-school max-w-[68ch]">
          <h2 className="!mt-0">A guru&apos;s blessing</h2>
          <p>Dr. Khagendra Thakur (1937–2020) was a noted Hindi critic, poet and satirist, born in Malini village, Godda. He taught Hindi at Murarka College, Sultanganj, where our founder, Prof. Palan Kumar Jha, was a student.</p>
          <p>Prof. Jha regarded him as his Gurudev, and Dr. Thakur treated him like a son. On 27 January 2013, he inaugurated the school his student had founded.</p>
          <div className="not-prose mt-6"><Button href="/about/khagendra-thakur" variant="line">Read more about Dr. Thakur</Button></div>
        </Reveal>
      </Section>

      <Section tone="white">
        <Reveal className="grid items-center gap-8 rounded-sm bg-brand p-8 text-white sm:p-12 lg:grid-cols-[1fr_auto]">
          <div>
            <p lang="hi" className="font-display text-[clamp(2rem,4vw,3rem)] leading-none text-highlight">{site.motto.hi}</p>
            <h2 className="mt-4 text-[1.6rem] text-white">Our vision, our values, and the two people the school is named after</h2>
            <p className="mt-2 max-w-[60ch] text-[#d6dfee]">Read why AKSD was started, what its motto means, and who Anil Kumar Jha and Shakuntala Devi were.</p>
          </div>
          <Button href="/about/vision">Read our vision</Button>
        </Reveal>
      </Section>


      <Journey />

      <Section tone="white" title="The school at a glance">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <dl className="grid grid-cols-1 sm:grid-cols-[180px_1fr]">
              {facts.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="border-t border-line pt-3 text-ink-2 sm:pb-3">{k}</dt>
                  <dd className="pb-3 font-semibold sm:border-t sm:border-line sm:pt-3">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <div>
            <ImageReveal className="aspect-[4/3] rounded-sm">
              <Image src={gate} alt="The AKSD school entrance gate" placeholder="blur" sizes="(min-width:1024px) 460px, 100vw" className="h-full w-full object-cover" />
            </ImageReveal>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/admissions">Admissions {site.admissionSession}</Button>
              <Button href="/contact" variant="line">Contact the office</Button>
            </div>
          </div>
        </div>
      </Section>

      <Leaders />
    </>
  );
}
