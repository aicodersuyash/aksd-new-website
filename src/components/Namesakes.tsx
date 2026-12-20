import Image from "next/image";
import { Reveal } from "./ui/Reveal";
import { namesakes, site } from "@/lib/site";

/** "The names behind AKSD": the founder's parents, after whom the school is named. */
export function Namesakes() {
  return (
    <section aria-labelledby="names-h" className="relative overflow-hidden py-24">
      <div className="wrap">
        <Reveal className="max-w-[62ch]">
          <h2 id="names-h" className="h2-size">The names behind AKSD</h2>
          <p className="lede mt-3">
            {site.name} carries the names of Prof. Palan Kumar Jha&apos;s parents. The school he built for the children of this region is named in their honour.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-2">
          {namesakes.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.12} className="relative bg-white p-6 sm:p-10">
              <div className="flex items-center gap-5">
                {p.photo ? (
                  <Image src={p.photo} alt={p.name} width={96} height={96} className="h-24 w-24 rounded-full object-cover" />
                ) : (
                  <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-highlight bg-brand font-display text-[1.9rem] sm:h-24 sm:w-24 sm:text-[2.6rem] leading-none text-white">
                    {p.hi.charAt(0)}
                  </span>
                )}
                <div>
                  <p lang="hi" className="font-display text-[1.6rem] leading-tight text-brand sm:text-[1.9rem]">{p.hi}</p>
                  <h3 className="text-[1.2rem]">{p.name}</h3>
                  <p className="text-accent-ink">{p.relation}</p>
                </div>
              </div>
              {p.story.length > 0 && (
                <div className="mt-6 space-y-3 text-ink-2">
                  {p.story.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
