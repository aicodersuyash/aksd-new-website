"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { albums as curatedAlbums, photos as curated, type Album, type Photo } from "./photos";

const ease = [0.16, 1, 0.3, 1] as const;

/** Uploaded photos (newest first) come before the curated albums. */
export function GalleryGrid({ cloud = [] }: { cloud?: Photo[] }) {
  const photos = [...cloud, ...curated];
  const albums = [...new Set([...cloud.map((p) => p.album), ...curatedAlbums])];
  const [album, setAlbum] = useState<Album | "All">("All");
  const [open, setOpen] = useState<number | null>(null);
  const list = album === "All" ? photos : photos.filter((p) => p.album === album);

  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, step]);

  const current = open === null ? null : list[open];

  return (
    <>
      <div role="group" aria-label="Albums" className="mb-8 flex flex-wrap gap-2">
        {["All", ...albums].map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={album === a}
            onClick={() => setAlbum(a)}
            className="rounded-sm border border-line bg-white px-4 py-2 font-medium transition-colors hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
          >
            {a}
          </button>
        ))}
      </div>

      <m.ul layout className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <m.li
              key={p.id ?? p.alt}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5, ease, delay: Math.min(i, 6) * 0.04 }}
              className="mb-4 break-inside-avoid"
            >
              <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-sm bg-line">
                {typeof p.src === "string" ? (
                  <span className="relative block aspect-[4/3]">
                    {/* Dashboard photos stored in Firestore are served from /media/gallery/<id>, already resized
                        on upload. Cloudflare's image resizer only reads static files, so they skip it. */}
                    <Image src={p.src} alt={p.alt} fill unoptimized={p.src.startsWith("/media/")} sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  </span>
                ) : (
                  <Image src={p.src} alt={p.alt} placeholder="blur" sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw" className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]" />
                )}
                <span aria-hidden className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-left text-[.95rem] text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  {p.alt}
                </span>
              </button>
            </m.li>
          ))}
        </AnimatePresence>
      </m.ul>

      <AnimatePresence>
        {current && (
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label={current.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[rgba(8,18,36,.94)] p-4 backdrop-blur-sm"
            onClick={() => setOpen(null)}
          >
            <m.figure key={current.id ?? current.alt} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease }} className="relative max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              {typeof current.src === "string" ? (
                // eslint-disable-next-line @next/next/no-img-element -- size unknown; the browser keeps the photo's own proportions
                <img src={current.src} alt={current.alt} className="max-h-[80vh] w-auto rounded-sm object-contain" />
              ) : (
                <Image src={current.src} alt={current.alt} placeholder="blur" sizes="100vw" className="max-h-[80vh] w-auto rounded-sm object-contain" />
              )}
              <figcaption className="mt-3 text-center text-white/85">{current.alt}</figcaption>
            </m.figure>
            <button type="button" aria-label="Close" autoFocus onClick={() => setOpen(null)} className="absolute top-4 right-4 rounded-sm p-2 text-white hover:bg-white/10"><X size={28} /></button>
            <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-2 rounded-sm p-2 text-white hover:bg-white/10 sm:left-6"><ChevronLeft size={36} /></button>
            <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-2 rounded-sm p-2 text-white hover:bg-white/10 sm:right-6"><ChevronRight size={36} /></button>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
