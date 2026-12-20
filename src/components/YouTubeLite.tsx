"use client";
import { useState } from "react";
import { Play } from "lucide-react";

/** Shows a thumbnail first; the YouTube player (heavy) loads only when tapped. */
export function YouTubeLite({ id, title, meta }: { id: string; title: string; meta?: string }) {
  const [play, setPlay] = useState(false);
  return (
    <figure className="m-0">
      <div className="relative aspect-video overflow-hidden rounded-sm bg-blue-ink">
        {play ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0 w-full" aria-label={`Play video: ${title}`} data-track="video_play">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-action text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                <Play aria-hidden fill="currentColor" size={26} className="ml-1" />
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3"><b className="block">{title}</b>{meta && <span className="text-[.95rem] text-ink-2">{meta}</span>}</figcaption>
    </figure>
  );
}
