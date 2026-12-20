import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Achievements and results",
  description: "Milestones and recognition at AKSD Residential School, Deoghar, from the first JAC board batch in 2017 to district-level student awards.",
  alternates: { canonical: "/achievements" },
  openGraph: og("/achievements"),
};

const items = [
  { yr: "2026", month: "January", kind: "Culture", title: "Barindra Kumar Ghosh Jayanti", text: "The school marked the freedom fighter's birth anniversary with cultural programmes and speeches." },
  { yr: "2025", kind: "Community", title: "Raksha Bandhan at Mohanpur Police Station", text: "Our girls visited the police station to tie rakhi to the officers and staff." },
  { yr: "2024", kind: "Recognition", title: "District-level Best Student Awards", text: "Several AKSD students were honoured at the Best Student Award function organised by Vivekananda Shaikshanik, Sansthanik & Kreeda Sansthan." },
  { yr: "2017", kind: "Academic", title: "First JAC board batch", text: "Our first batch sat and cleared the JAC Class 8 board examination." },
  { yr: "2014", kind: "Community", title: "Condolence assembly for the Peshawar school victims", text: "Students held an assembly in memory of the children killed in the Peshawar school attack." },
];

export default function AchievementsPage() {
  return (
    <>
      <PageHero title="Achievements and results" intro="Recognition for our students, and the events that show what kind of school AKSD is." crumbs={[{ href: "/achievements", label: "Achievements" }]} />
      <Section tone="white">
        <div className="grid gap-14 lg:grid-cols-[1fr_340px]">
          <ol>
            {items.map((it, i) => (
              <Reveal as="li" key={it.title} delay={i * 0.05} className="grid gap-2 border-t border-line py-7 sm:grid-cols-[120px_1fr]">
                <span className="font-display text-[2rem] leading-none text-brand">{it.yr}</span>
                <div>
                  <span className="text-[.92rem] font-semibold text-accent-ink">{it.kind}{it.month ? `, ${it.month}` : ""}</span>
                  <h2 className="mt-1 text-[1.4rem]">{it.title}</h2>
                  <p className="mt-1.5 text-ink-2">{it.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <aside className="self-start rounded-sm bg-brand p-7 text-white lg:sticky lg:top-28">
            <h2 className="text-[1.5rem] text-white">Exam results</h2>
            <p className="mt-2 text-[#d6dfee]">Parents can check Term 1, Term 2 and Annual results with the class, roll number and father&apos;s name.</p>
            <div className="mt-5"><Button href="/results">Check a result</Button></div>
          </aside>
        </div>
      </Section>
    </>
  );
}
