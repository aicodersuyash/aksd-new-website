import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { YouTubeLite } from "@/components/YouTubeLite";
import { site } from "@/lib/site";
import hero from "@public/images/campus/aksd-morning-yoga-trikut-pahar-deoghar.jpg";
import cricket from "@public/images/campus/aksd-sports-day-cricket.jpg";
import puja from "@public/images/events/aksd-puja-celebration.jpg";
import independence from "@public/images/events/aksd-independence-day-2024.jpg";
import prayer from "@public/images/events/aksd-prayer-assembly.jpg";

export const metadata: Metadata = {
  title: "Campus life",
  description: "Life at AKSD Residential School, Deoghar: morning yoga, prayer assembly, sports, festivals and national days on a green campus near Trikut Pahar.",
  alternates: { canonical: "/campus-life" },
  openGraph: og("/campus-life"),
};

const blocks = [
  { img: prayer, alt: "Students seated in rows in the corridor for prayer assembly", title: "Mornings", text: "The day begins with yoga on the ground, often at sunrise with Trikut Pahar in view, followed by prayer assembly." },
  { img: cricket, alt: "Students lined up for a cricket match on sports day", title: "Sport", text: "Cricket, football, volleyball and outdoor games on the open grounds, and a sports day with cricket on the main ground." },
  { img: puja, alt: "A puja celebration on campus", title: "Festivals and culture", text: "Festivals such as Janmashtami are celebrated together with puja and cultural programmes." },
  { img: independence, alt: "Students lined up for the Independence Day assembly", title: "National days", text: "Independence Day, Republic Day and the birth anniversaries of national figures are marked with assemblies and speeches." },
];

const videos = [
  { id: "BW4d0quBO_M", title: "Front view of the school campus", meta: "Campus tour" },
  { id: "HbUZzopNvNk", title: "Director's Independence Day speech", meta: "National events" },
  { id: "8OIL-xzOvmk", title: "Janmashtami celebrations", meta: "Cultural events" },
];

export default function CampusLifePage() {
  return (
    <>
      <PageHero title="Campus life" intro="Yoga at sunrise, cricket in the afternoon and festivals through the year, on an open campus at the foot of Trikut Pahar." crumbs={[{ href: "/campus-life", label: "Campus life" }]} image={hero} />
      <Section tone="white">
        <div className="space-y-20">
          {blocks.map((b, i) => (
            <div key={b.title} className={`grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <ImageReveal className="aspect-[16/10] rounded-sm">
                <Image src={b.img} alt={b.alt} placeholder="blur" sizes="(min-width:1024px) 620px, 100vw" className="h-full w-full object-cover" />
              </ImageReveal>
              <Reveal>
                <h2 className="h2-size">{b.title}</h2>
                <p className="lede mt-3">{b.text}</p>
              </Reveal>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Watch AKSD on YouTube" intro={<>Campus tours, celebrations and speeches on the school&apos;s channel.</>}>
        <div className="grid gap-8 md:grid-cols-3">
          {videos.map((v, i) => <Reveal key={v.id} delay={i * 0.08}><YouTubeLite {...v} /></Reveal>)}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href={site.social.youtube} target="_blank" rel="noopener">Open our YouTube channel</Button>
          <Button href="/gallery" variant="line">See the photo gallery</Button>
        </div>
      </Section>
    </>
  );
}
