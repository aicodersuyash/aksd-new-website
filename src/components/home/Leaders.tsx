import Image from "next/image";
import Link from "next/link";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import director from "@public/images/leaders/prof-palan-kumar-jha.jpg";
import principal from "@public/images/leaders/madhumala-kumari.jpg";
import chairman from "@public/images/leaders/indra-nath-jha.jpg";

const people = [
  { img: director, name: "Prof. Palan Kumar Jha", role: "Founder and Director", text: "36 years of teaching, including more than 10 years at LDSAS College.", pos: "50% 30%" },
  { img: principal, name: "Madhumala Kumari", role: "Principal", text: "More than 17 years of teaching and school leadership.", link: { href: "/about/principal-message", label: "Read her message" }, pos: "50% 30%" },
  { img: chairman, name: "Indra Nath Jha", role: "Chairman, Sishupalan Educational & Welfare Society", text: "Oversees the society that governs and manages the school.", pos: "50% 20%" },
];

export function Leaders() {
  return (
    <section aria-labelledby="lead-h" className="bg-white py-24">
      <div className="wrap">
        <Reveal>
          <h2 id="lead-h" className="h2-size">The people who run the school</h2>
          <p className="mt-3 mb-11 max-w-[62ch] text-ink-2">AKSD is led by its founder, a principal with long classroom experience, and the society that governs the school.</p>
        </Reveal>
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.1} as="div">
              <article className="group">
                <ImageReveal className="aspect-[4/5] rounded-sm" delay={i * 0.1}>
                  <Image src={p.img} alt={p.name} placeholder="blur" sizes="(min-width:1024px) 360px, (min-width:640px) 50vw, 100vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" style={{ objectPosition: p.pos }} />
                </ImageReveal>
                <h3 className="mt-4 text-[1.3rem]">{p.name}</h3>
                <p className="mb-2 text-[.95rem] font-medium text-accent-ink">{p.role}</p>
                <p className="text-[.98rem] text-ink-2">
                  {p.text}{" "}
                  {p.link && <Link href={p.link.href} className="font-semibold text-action underline underline-offset-4">{p.link.label}</Link>}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
