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
  { hi: "ज्ञान", en: "Knowledge", text: "Strong foundations in every subject, following the NCERT pattern." },
  { hi: "संस्कार", en: "Values", text: "Discipline, respect and care, built into daily school life." },
  { hi: "नेतृत्व", en: "Leadership", text: "Assemblies, events and sport where children learn to lead." },
  { hi: "स्वावलंबन", en: "Self-reliance", text: "Residential life that teaches children to manage on their own." },
];

// How the school hopes to help build a good society. Education leads; the rest follow from it.
const goals = [
  { hi: "समानता", en: "Equality", text: "A good society gives every person the same respect. We want our students to grow up without discrimination of caste, religion, gender or income." },
  { hi: "सेवा", en: "Service", text: "A good society looks after its people. We want our students to use what they learn to help their families, their villages and those in need." },
  { hi: "राष्ट्र निर्माण", en: "Nation-building", text: "A strong nation is built by responsible citizens. We want our students to be honest, to think for themselves and to contribute to the country." },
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

      <Section title="Building a good society through education" intro="We believe that a fair and caring society begins in the classroom. This is the society we want our students to help build.">
        <div className="overflow-hidden rounded-sm border border-line">
          <Reveal className="bg-brand p-7 text-white sm:p-10">
            <p lang="hi" className="font-display text-[clamp(2.4rem,5vw,3.4rem)] leading-tight text-highlight">शिक्षा</p>
            <h3 className="mt-1 text-[1.3rem] text-white">Education comes first</h3>
            <p className="mt-3 max-w-[68ch] text-[1.08rem] text-[#d6dfee]">Education gives a child knowledge, confidence and the freedom to choose their own future. It is also the surest way to end discrimination and poverty. Every other goal we have for society depends on it, so we want good education to reach every child in India.</p>
          </Reveal>
          <div className="grid gap-px bg-line md:grid-cols-3">
            {goals.map((v, i) => (
              <Reveal key={v.en} delay={i * 0.08} className="bg-white p-7">
                <p lang="hi" className="font-display text-[2.2rem] leading-tight text-brand">{v.hi}</p>
                <h3 className="mt-2 text-[1.1rem] text-accent-ink">{v.en}</h3>
                <p className="mt-2 text-ink-2">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal className="mt-14 max-w-[68ch]">
          <h3 className="text-[1.5rem]">Where this vision comes from</h3>
          <p className="mt-3">This vision comes from Anil Kumar Jha (1942–2002), the father of our founder. He was a medical practitioner and social worker from Surihari village in Bihar, who worked for education and equality in his community.</p>
          <p className="mt-3">When his son, Palan Kumar Jha, was selected for the Air Force, Anil Kumar Jha hoped he would serve the country in another way. He believed that India&apos;s progress depended on education, and told the Air Force doctor who congratulated him:</p>
          <blockquote className="mt-5 border-l-4 border-highlight pl-6">
            <p lang="hi" className="font-display text-[1.45rem] leading-relaxed text-brand">मेरा बेटा शिक्षक बनेगा, प्रोफ़ेसर बनेगा। वह स्कूल खोलेगा, कॉलेज खोलेगा। बच्चों को पढ़ाकर एक अच्छे राष्ट्र का निर्माण करेगा।</p>
            <p className="mt-2 text-ink-2">&ldquo;My son will become a teacher and a professor. He will open a school and a college. By educating children, he will help build a good nation.&rdquo;</p>
            <footer className="mt-3 text-[.95rem] font-semibold">Anil Kumar Jha, as remembered by the family</footer>
          </blockquote>
          <p className="mt-6">Palan Kumar Jha went on to become a professor, and founded AKSD in 2012. He passes on the same lesson of setting a goal early and working steadily towards it:</p>
          <blockquote className="mt-5 border-l-4 border-highlight pl-6">
            <p lang="hi" className="font-display text-[1.45rem] leading-relaxed text-brand">बड़ा सपना देखो, खुली आँखों से देखो, और उस पर काम करो, तो उसे पा सकोगे।</p>
            <p className="mt-2 text-ink-2">&ldquo;Dream big, dream with your eyes open, and work for it. Then you will achieve it.&rdquo;</p>
            <footer className="mt-3 text-[.95rem] font-semibold">Prof. Palan Kumar Jha, founder</footer>
          </blockquote>
          <div className="mt-8"><Button href="/about/anil-kumar-jha">Know more about Anil Kumar Jha</Button></div>
        </Reveal>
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
