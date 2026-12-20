import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Namesakes } from "@/components/Namesakes";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";
import hero from "@public/images/campus/trikut-pahar-sunrise-near-aksd.jpg";
import yoga from "@public/images/campus/aksd-morning-yoga-trikut-pahar-deoghar.jpg";

export const metadata: Metadata = {
  title: "Our vision",
  description: `Why AKSD was founded, its motto ${site.motto.hi} ("${site.motto.en}"), its values, and Anil Kumar Jha and Shakuntala Devi, after whom it is named.`,
  alternates: { canonical: "/about/vision" },
  openGraph: og("/about/vision"),
};

const values = [
  { hi: "ज्ञान", en: "Knowledge", text: "Strong foundations in every subject, taught in English and Hindi." },
  { hi: "संस्कार", en: "Values", text: "Discipline, respect and care, built into daily school life." },
  { hi: "नेतृत्व", en: "Leadership", text: "Assemblies, events and sport where children learn to lead." },
  { hi: "स्वावलंबन", en: "Self-reliance", text: "Residential life that teaches children to manage on their own." },
];

export default function VisionPage() {
  return (
    <>
      <PageHero
        title="Our vision"
        intro="A good school close to home, for the children of this region."
        crumbs={[{ href: "/about", label: "About us" }, { href: "/about/vision", label: "Our vision" }]}
        image={hero}
        imageAlt="Sunrise over Trikut Pahar near the school"
      />

      <Section tone="white">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="prose-school">
            <h2 className="!mt-0">Why AKSD exists</h2>
            <p>Prof. Palan Kumar Jha founded the school in 2012 with one aim: children in this region should not have to leave home to get a good education.</p>
            <p>He named it after his parents, Anil Kumar Jha and Shakuntala Devi. Every child who studies here carries their names.</p>
          </Reveal>
          <ImageReveal className="aspect-[4/3] rounded-sm">
            <Image src={yoga} alt="Students at morning yoga on the school ground, Trikut Pahar behind" placeholder="blur" sizes="(min-width:1024px) 560px, 100vw" className="h-full w-full object-cover" />
          </ImageReveal>
        </div>
      </Section>

      <section aria-labelledby="motto-h" className="relative overflow-hidden bg-blue-ink py-24 text-white">
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-highlight/15 blur-3xl" />
        <div className="wrap relative text-center">
          <h2 id="motto-h" className="sr-only">Our motto</h2>
          <Reveal>
            <p lang="hi" className="font-display text-[clamp(3rem,9vw,6.5rem)] leading-none text-highlight">{site.motto.hi}</p>
            <p className="mt-5 font-display text-[1.6rem] text-white">{site.motto.en}</p>
            <p className="mx-auto mt-5 max-w-[56ch] text-[#d6dfee]">
              The school&apos;s motto asks each child to find their own light: to think for themselves and stand on their own feet.
            </p>
          </Reveal>
        </div>
      </section>

      <Namesakes />

      <Section tone="white" title="What we stand for" intro={<>Our four values, written on the school&apos;s walls and repeated in every assembly.</>}>
        <div className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <Reveal key={v.en} delay={i * 0.08} className="bg-white p-7">
              <p lang="hi" className="font-display text-[2.2rem] leading-none text-brand">{v.hi}</p>
              <p className="mt-2 font-semibold text-accent-ink">{v.en}</p>
              <p className="mt-2 text-ink-2">{v.text}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <Button href="/about">Read the school&apos;s story</Button>
          <Button href={`/admissions`} variant="line">Admissions {site.admissionSession}</Button>
        </div>
      </Section>
    </>
  );
}
