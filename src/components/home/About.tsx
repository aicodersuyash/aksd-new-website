import Image from "next/image";
import { TextLink } from "@/components/ui/Button";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import { site } from "@/lib/site";
import img from "@public/images/campus/aksd-school-building-and-ground.jpg";

const facts = [
  ["Board", `Jharkhand Academic Council (JAC), code ${site.jacCode}`],
  ["Classes", site.classes],
  ["Students", "Girls and boys, day and residential"],
  ["Curriculum", site.curriculum],
  ["Medium", site.medium],
  ["Campus", "3 acres in Chandayan, near Trikut Pahar"],
];

export function About() {
  return (
    <section id="about" className="bg-white py-24">
      <div className="wrap grid items-center gap-16 lg:grid-cols-2">
        <figure>
          <ImageReveal className="aspect-[4/3] rounded-sm">
            <Image src={img} alt="AKSD school buildings and the open ground, with the Trikut hills behind" placeholder="blur" sizes="(min-width:1024px) 560px, 100vw" className="h-full w-full object-cover" />
          </ImageReveal>
          <figcaption className="mt-2.5 text-[.9rem] text-ink-2">The main ground, with the Trikut hills to the west.</figcaption>
        </figure>
        <Reveal>
          <h2 className="h2-size">A school built for the children of Santhal Pargana</h2>
          <p className="lede mt-4">Prof. Palan Kumar Jha founded AKSD in 2012 so that children in this region could study close to home, in a safe place, without giving up on quality.</p>
          <p className="mt-4">The school was inaugurated on 27 January 2013 by the Hindi critic and poet Dr. Khagendra Thakur, our founder&apos;s teacher. It is run by the {site.society} and follows the NCERT pattern in English medium, with yoga, sport, music and values education as part of every week.</p>
          <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-7 gap-y-2.5 border-t border-line pt-5">
            {facts.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-ink-2">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6"><TextLink href="/about">Read our story</TextLink></p>
        </Reveal>
      </div>
    </section>
  );
}
