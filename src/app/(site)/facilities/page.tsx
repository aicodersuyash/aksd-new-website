import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Image, { type StaticImageData } from "next/image";
import { Droplets, GraduationCap, MessageCircle, School, Monitor, Trophy, BedDouble, UtensilsCrossed, Bus, ShieldCheck, Trees, Zap } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import hero from "@public/images/campus/aksd-school-building-and-ground.jpg";
import buses from "@public/images/campus/aksd-school-buses.jpg";
import ground from "@public/images/campus/aksd-students-playground-trikut-pahar.jpg";
import night from "@public/images/campus/aksd-campus-at-night.jpg";

export const metadata: Metadata = {
  title: "Facilities",
  description: "AKSD Residential School, Deoghar: library, computer lab, sports grounds, separate boys' and girls' hostels, dining hall, school buses and CCTV.",
  alternates: { canonical: "/facilities" },
  openGraph: og("/facilities"),
};

const items = [
  { icon: GraduationCap, t: "Trained teachers", d: "Trained teachers for every class, from Nursery to Class 10." },
  { icon: School, t: "Classrooms", d: "Well-ventilated, naturally lit classrooms." },
  { icon: Monitor, t: "Computer lab and library", d: "An internet-enabled computer lab, and books and reference material for every class." },
  { icon: Trophy, t: "Sports grounds", d: "Open fields for cricket, football, volleyball and outdoor games." },
  { icon: BedDouble, t: "Boys' and girls' hostels", d: "Separate residential blocks with care around the clock." },
  { icon: UtensilsCrossed, t: "Dining hall", d: "A hygienic kitchen serving nutritious meals." },
  { icon: Bus, t: "School buses", d: "Three school buses for day scholars." },
  { icon: ShieldCheck, t: "Safety and CCTV", d: "CCTV surveillance and controlled entry." },
  { icon: Trees, t: "Green campus", d: "3 acres of trees and open ground near Trikut Pahar." },
  { icon: Zap, t: "Power backup", d: "Inverters and generators keep classes running." },
  { icon: Droplets, t: "R.O. drinking water", d: "Purified R.O. drinking water for students." },
  { icon: MessageCircle, t: "Parent updates", d: "Announcements on the school's WhatsApp community and regular parent-teacher meetings." },
];

const features: { img: StaticImageData; alt: string; title: string; text: string }[] = [
  { img: ground, alt: "Students playing on the main ground with Trikut Pahar behind", title: "Open grounds", text: "The main ground hosts morning yoga, assemblies, sports day and break-time games." },
  { img: buses, alt: "The three yellow AKSD school buses", title: "Safe transport", text: "Three school buses carry day scholars to and from school every day." },
  { img: night, alt: "The AKSD campus lit up at night", title: "A campus that's home", text: "For boarders, the campus is home, with separate hostels and a dining hall on site." },
];

export default function FacilitiesPage() {
  return (
    <>
      <PageHero title="Facilities" intro="Everything a day scholar or boarder needs, on one 3-acre campus at the foot of Trikut Pahar." crumbs={[{ href: "/facilities", label: "Facilities" }]} image={hero} />
      <Section tone="white">
        <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <Reveal as="li" key={it.t} delay={(i % 5) * 0.06} className="group bg-white p-6 transition-colors hover:bg-paper">
              <it.icon aria-hidden size={28} strokeWidth={1.6} className="mb-3 text-accent transition-transform duration-300 group-hover:-translate-y-0.5" />
              <h2 className="text-[1.12rem]">{it.t}</h2>
              <p className="mt-1 text-[.97rem] text-ink-2">{it.d}</p>
            </Reveal>
          ))}
        </ul>
      </Section>
      <Section>
        <div className="space-y-16">
          {features.map((f, i) => (
            <div key={f.title} className={`grid items-center gap-10 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <ImageReveal className="aspect-[16/10] rounded-sm">
                <Image src={f.img} alt={f.alt} placeholder="blur" sizes="(min-width:1024px) 560px, 100vw" className="h-full w-full object-cover" />
              </ImageReveal>
              <Reveal>
                <h2 className="h2-size">{f.title}</h2>
                <p className="lede mt-3">{f.text}</p>
              </Reveal>
            </div>
          ))}
        </div>
        <div className="mt-14"><Button href="/contact#visit">Visit the campus</Button></div>
      </Section>
    </>
  );
}
