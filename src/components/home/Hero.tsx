import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";
import heroImg from "@public/images/campus/aksd-morning-yoga-trikut-pahar-deoghar.jpg";

// The Trikut Pahar outline. It is drawn once on load and forms the bottom edge of the hero.
const RIDGE =
  "M0 100 C160 98 300 92 420 90 C500 89 540 80 580 72 C610 66 625 58 640 50 C652 44 660 36 670 26 C678 18 684 12 690 12 C697 12 702 20 710 30 C720 42 728 46 738 44 C750 42 758 32 768 30 C780 28 788 38 800 46 C812 54 822 52 834 48 C846 44 856 46 870 54 C900 70 960 80 1040 86 C1140 92 1260 96 1440 98";

// Each line slides up from behind a mask: a cinematic title reveal.
// The mask clips anything outside the line box, so Hindi lines get extra room above
// for the matras (the marks on top of the letters, as in "दी" and "पो").
function Line({ children, delay, className = "pb-[0.08em]" }: { children: React.ReactNode; delay: number; className?: string }) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <span className="line-up" style={{ animationDelay: `${delay}s` }}>{children}</span>
    </span>
  );
}

// All hero motion is CSS (see globals.css), so it starts instantly and costs no JavaScript.
export function Hero() {
  return (
    <section aria-label="Introduction" className="relative flex min-h-[88svh] items-end overflow-hidden bg-blue-ink text-white md:min-h-[min(90vh,780px)]">
      <div className="parallax absolute inset-0 will-change-transform">
        <div className="kenburns h-full w-full">
          <Image
            src={heroImg}
            alt="Students doing morning yoga on the AKSD ground at sunrise, with Trikut Pahar behind the campus"
            preload
            loading="eager"
            fetchPriority="high"
            fill
            sizes="100vw"
            placeholder="blur"
            className="object-cover object-[50%_62%]"
          />
        </div>
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,22,44,.72)_0%,rgba(10,22,44,.3)_55%,rgba(10,22,44,0)_80%),linear-gradient(180deg,rgba(10,22,44,0)_40%,rgba(10,22,44,.6)_100%)]" />

      <div className="scroll-fade wrap relative z-10 w-full pt-14 pb-28 md:pt-20 md:pb-40">
        <div className="max-w-[740px]">
          <p lang="hi" className="font-display text-[clamp(2.7rem,7vw,5rem)] font-semibold leading-[1.2]">
            <Line delay={0.25} className="pt-[0.12em] pb-[0.12em]">{site.motto.hi}</Line>
          </p>
          <p className="fade-up mt-2 mb-7 text-[1.05rem] text-white/90" style={{ animationDelay: "0.9s" }}>
            “{site.motto.en}”, the motto on our crest.
          </p>
          <h1 className="mb-3 max-w-[30ch] text-[clamp(1.4rem,2.5vw,2rem)] font-medium text-white">
            <Line delay={0.55}>Anil Kumar Shakuntala Devi</Line>
            <Line delay={0.67}>Residential School, Deoghar</Line>
          </h1>
          <p className="fade-up max-w-[54ch] text-[1.1rem] text-white/90" style={{ animationDelay: "1s" }}>
            A co-educational day and residential school for Nursery to Class 10, on a 3-acre campus at the foot of Trikut Pahar.
          </p>
          <div className="fade-up mt-6 flex flex-wrap gap-3" style={{ animationDelay: "1.15s" }}>
            <Button href="/admissions">Apply for {site.admissionSession}</Button>
            <Button href="/contact#visit" variant="ghost">Plan a campus visit</Button>
          </div>
        </div>
      </div>

      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px z-20 block h-auto w-full">
        <path d={`${RIDGE} L1440 120 L0 120 Z`} fill="var(--color-paper)" />
        <path d={RIDGE} pathLength={1} fill="none" stroke="var(--color-highlight)" strokeWidth={2} className="draw" />
      </svg>
    </section>
  );
}
