import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Image from "next/image";
import { BookOpen, Languages, Award, Monitor, HeartHandshake, Music } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";
import hero from "@public/images/events/aksd-prayer-assembly.jpg";
import yoga from "@public/images/events/aksd-international-yoga-day-2024.jpg";

export const metadata: Metadata = {
  title: "Academics",
  description: "Academics at AKSD Residential School, Deoghar: JAC-affiliated school following the NCERT pattern from Nursery to Class 10, in English medium, with three examinations a year.",
  alternates: { canonical: "/academics" },
  openGraph: og("/academics"),
};

const stages = [
  { name: "Pre-primary", classes: "Nursery, LKG, UKG", text: "Rhymes in English and Hindi, counting, writing, drawing and play-based learning." },
  { name: "Primary", classes: "Classes 1 to 5", text: "English, Hindi, Mathematics, EVS, G.K., Computer, Drawing and handwriting." },
  { name: "Middle", classes: "Classes 6 to 8", text: "Science, Social Studies and Sanskrit join the core subjects. Class 8 sits the JAC board examination." },
  { name: "Secondary", classes: "Classes 9 and 10", text: "Preparation for the JAC Class 10 board examination." },
];

const pillars = [
  { icon: BookOpen, title: "NCERT pattern", text: "NCERT books and pattern, with activity-based, student-centred teaching in line with NEP 2020." },
  { icon: Languages, title: "English medium", text: "Classes are taught in English, with some teaching in Hindi for better understanding, as NEP 2020 encourages." },
  { icon: Award, title: "JAC affiliated", text: `Affiliated to the Jharkhand Academic Council, school code ${site.jacCode}. Board results since our first batch in 2017.` },
  { icon: Monitor, title: "Computer lab", text: "An internet-connected lab for computer lessons and digital literacy." },
  { icon: HeartHandshake, title: "Values and yoga", text: "Morning yoga, moral education and prayer assembly are part of every day." },
  { icon: Music, title: "Arts and culture", text: "Cultural programmes on festivals and national days give students time on stage." },
];

const exams = [
  { name: "Term 1", text: "First terminal examination." },
  { name: "Term 2", text: "Second terminal examination." },
  { name: "Annual", text: "Final examination for promotion to the next class." },
];

export default function AcademicsPage() {
  return (
    <>
      <PageHero title="Academics" intro="A JAC-affiliated school that follows NCERT books and pattern from Nursery to Class 10, in English medium, with yoga, values and the arts built into the week." crumbs={[{ href: "/academics", label: "Academics" }]} image={hero} />

      <Section tone="white" title="How we teach">
        <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p, i) => (
            <Reveal key={p.title} delay={(i % 3) * 0.08}>
              <p.icon aria-hidden className="mb-3 text-accent" size={28} strokeWidth={1.6} />
              <h3 className="text-[1.25rem]">{p.title}</h3>
              <p className="mt-1.5 text-ink-2">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section title="Stages of school" intro="Subjects listed are those that appear on our report cards.">
        <ol className="relative grid gap-4 lg:grid-cols-4">
          {stages.map((s, i) => (
            <Reveal as="li" key={s.name} delay={i * 0.1} className="relative rounded-sm border border-line bg-white p-6">
              <span className="font-display text-[2rem] leading-none text-accent-ink">{i + 1}</span>
              <h3 className="mt-3 text-[1.3rem]">{s.name}</h3>
              <p className="font-semibold">{s.classes}</p>
              <p className="mt-2 text-ink-2">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section tone="white">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <h2 className="h2-size">Examinations and report cards</h2>
            <p className="lede mt-3">Three examinations each session. Every subject is marked out of 100 and the pass mark is 33. Drawing and writing are graded.</p>
            <ul className="mt-6">
              {exams.map((e) => (
                <li key={e.name} className="grid grid-cols-[110px_1fr] border-t border-line py-3"><b>{e.name}</b><span className="text-ink-2">{e.text}</span></li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3"><Button href="/results">Check a result</Button><Button href="/achievements" variant="line">Achievements</Button></div>
          </Reveal>
          <ImageReveal className="aspect-[4/3] rounded-sm">
            <Image src={yoga} alt="Students on yoga mats on the school ground for International Yoga Day" placeholder="blur" sizes="(min-width:1024px) 560px, 100vw" className="h-full w-full object-cover" />
          </ImageReveal>
        </div>
      </Section>
    </>
  );
}
