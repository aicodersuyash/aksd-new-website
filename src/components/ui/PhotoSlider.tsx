"use client";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export type Slide = { img: StaticImageData; alt: string; caption: string };

/**
 * A small photo slider. It moves on every `interval` ms, pauses on hover, focus or the
 * pause button, and never moves by itself for visitors who prefer reduced motion.
 * Each caption changes with its photo, so photo credits are always shown.
 */
export function PhotoSlider({ slides, label, interval = 5000 }: { slides: Slide[]; label: string; interval?: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false); // hover or keyboard focus inside
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(m.matches);
    on(); m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  const auto = !paused && !hold && !reduced && slides.length > 1;
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setI((x) => (x + 1) % slides.length), interval);
    return () => clearTimeout(t);
  }, [auto, i, interval, slides.length]);
  const go = (n: number) => setI((n + slides.length) % slides.length);
  const btn = "grid size-9 place-items-center rounded-full border border-line bg-white text-brand transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="mx-auto max-w-[350px]"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false); }}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-paper">
        {slides.map((s, n) => (
          <div key={s.img.src} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${slides.length}`} aria-hidden={n !== i} className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${n === i ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            <Image src={s.img} alt={s.alt} placeholder="blur" sizes="350px" className="h-full w-full object-cover" preload={n === 0} loading={n === 0 ? "eager" : "lazy"} />
          </div>
        ))}
      </div>
      <p aria-live={auto ? "off" : "polite"} className="mt-2.5 min-h-[2.8em] text-[.9rem] text-ink-2">{slides[i].caption}</p>
      {slides.length > 1 && (
        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="flex gap-2">
            <button type="button" className={btn} aria-label="Previous photo" onClick={() => go(i - 1)}><ChevronLeft aria-hidden size={18} /></button>
            <button type="button" className={btn} aria-label="Next photo" onClick={() => go(i + 1)}><ChevronRight aria-hidden size={18} /></button>
          </div>
          <div className="flex items-center gap-1">
            {slides.map((s, n) => (
              <button key={s.img.src} type="button" aria-label={`Show photo ${n + 1}`} aria-current={n === i || undefined} onClick={() => go(n)} className="grid size-6 place-items-center">
                <span className={`block size-2.5 rounded-full transition-colors ${n === i ? "bg-brand" : "bg-line"}`} />
              </button>
            ))}
          </div>
          {!reduced && (
            <button type="button" className={btn} aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused((p) => !p)}>
              {paused ? <Play aria-hidden size={16} /> : <Pause aria-hidden size={16} />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
