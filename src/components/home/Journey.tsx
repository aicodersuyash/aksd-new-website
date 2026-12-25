import Image from "next/image";
import Link from "next/link";
import bg from "@public/images/campus/trikut-pahar-sunrise-near-aksd.jpg";

const steps = [
  { yr: "2012", kind: "Founding", title: "AKSD is founded", text: "Prof. Palan Kumar Jha establishes the school on 29 February 2012, under the Sishupalan Educational & Welfare Society." },
  { yr: "2013", kind: "Founding", title: "Inauguration by Dr. Khagendra Thakur", text: "The Hindi critic and poet, our founder's teacher, opens the school on 27 January 2013." },
  { yr: "2017", kind: "Academic", title: "First JAC board batch", text: "Our first batch sits and clears the JAC Class 8 board examination." },
  { yr: "Today", kind: "The school now", title: "Nursery to Class 10, day and residential", text: "Separate boys' and girls' hostels, three school buses for day scholars, and a 3-acre campus at the foot of Trikut Pahar." },
];

export function Journey() {
  return (
    <section aria-labelledby="journey-h" className="relative overflow-hidden bg-brand py-28 text-[#e9eff7]">
      <div className="bg-drift absolute -inset-y-[10%] inset-x-0">
        <Image src={bg} alt="" fill sizes="100vw" placeholder="blur" className="object-cover object-[50%_30%]" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,30,58,.95)_0%,rgba(12,30,58,.86)_45%,rgba(12,30,58,.7)_100%)]" />

      <div className="wrap relative grid items-start gap-14 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-32">
          <h2 id="journey-h" className="reveal text-[clamp(2.4rem,4.6vw,3.6rem)] text-white">
            Since 2012
          </h2>
          <p className="mt-4 max-w-[44ch] text-[1.12rem] text-[#c9d4e6]">From a founder&apos;s idea to a full Nursery to Class 10 school. The steps that shaped AKSD into the school it is today.</p>
          <p className="mt-6"><Link href="/about" className="font-semibold text-highlight underline underline-offset-4">Read our full story</Link></p>
        </div>

        <ol className="relative">
          <span aria-hidden className="absolute top-2 bottom-2 left-0 w-px bg-white/20" />
          <span aria-hidden className="grow-line absolute top-2 bottom-2 left-0 w-px origin-top bg-gradient-to-b from-highlight to-accent" />
          {steps.map((s) => (
            <li key={s.yr} className="reveal-x relative pb-10 pl-10 last:pb-0">
              <span aria-hidden className="pop absolute top-3.5 -left-[6px] h-[11px] w-[11px] rounded-full bg-accent shadow-[0_0_0_4px_rgba(232,128,26,.25)]" />
              <span className="block font-display text-[clamp(2rem,4vw,2.5rem)] leading-none font-semibold text-white">{s.yr}</span>
              <span className="mt-2.5 mb-1.5 inline-block text-[.9rem] font-semibold text-highlight">{s.kind}</span>
              <h3 className="mb-1.5 text-[1.3rem] text-white">{s.title}</h3>
              <p className="max-w-[52ch] text-[#c9d4e6]">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
