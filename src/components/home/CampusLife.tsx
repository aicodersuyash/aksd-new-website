import Image, { type StaticImageData } from "next/image";
import { Button } from "@/components/ui/Button";
import { ImageReveal, Reveal } from "@/components/ui/Reveal";
import playground from "@public/images/campus/aksd-students-playground-trikut-pahar.jpg";
import cricket from "@public/images/campus/aksd-sports-day-cricket.jpg";
import buses from "@public/images/campus/aksd-school-buses.jpg";
import yogaDay from "@public/images/events/aksd-international-yoga-day-2024.jpg";
import independence from "@public/images/events/aksd-independence-day-2024.jpg";
import prayer from "@public/images/events/aksd-prayer-assembly.jpg";

type Tile = { src: StaticImageData; alt: string; caption: string; cls: string; sizes: string };
const tiles: Tile[] = [
  { src: playground, alt: "Students in uniform playing on the school ground with Trikut Pahar in the background", caption: "Break time on the main ground", cls: "md:col-span-7 md:row-span-2", sizes: "(min-width:768px) 640px, 100vw" },
  { src: cricket, alt: "Students lined up for a cricket match on sports day", caption: "Sports day cricket", cls: "md:col-span-5", sizes: "(min-width:768px) 460px, 100vw" },
  { src: buses, alt: "Students having lunch on the ground beside the three yellow school buses", caption: "Our three school buses", cls: "md:col-span-5", sizes: "(min-width:768px) 460px, 100vw" },
  { src: yogaDay, alt: "Students on yoga mats on the school ground for International Yoga Day", caption: "International Yoga Day, 2024", cls: "md:col-span-4", sizes: "(min-width:768px) 380px, 100vw" },
  { src: independence, alt: "Students lined up on the ground for the Independence Day assembly", caption: "Independence Day, 2024", cls: "md:col-span-4", sizes: "(min-width:768px) 380px, 100vw" },
  { src: prayer, alt: "Students seated in rows in the school corridor for the prayer assembly", caption: "Prayer assembly", cls: "md:col-span-4", sizes: "(min-width:768px) 380px, 100vw" },
];

export function CampusLife() {
  return (
    <section id="life" className="py-24">
      <div className="wrap">
        <Reveal className="mb-9 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="h2-size">Life on campus</h2>
            <p className="lede mt-3">Mornings start with yoga on the ground. Afternoons belong to cricket, football and the open fields.</p>
          </div>
          <Button href="/gallery" variant="line">Open the gallery</Button>
        </Reveal>
        <div className="grid auto-rows-[200px] grid-cols-1 gap-3.5 md:auto-rows-[220px] md:grid-cols-12">
          {tiles.map((t, i) => (
            <figure key={t.caption} className={`group relative m-0 overflow-hidden rounded-sm ${t.cls}`}>
              <ImageReveal className="h-full" delay={(i % 3) * 0.08}>
                <Image src={t.src} alt={t.alt} placeholder="blur" sizes={t.sizes} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
              </ImageReveal>
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgba(10,22,44,.75))] px-4 pt-8 pb-3 font-medium text-white">
                <span className="inline-block translate-y-0 transition-transform duration-300 group-hover:-translate-y-0.5">{t.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
