"use client";
import { useRef, useState } from "react";
import { Play } from "lucide-react";

/** A video that loads nothing until tapped, with a large play button over the poster. */
export function VideoPlayer({ src, poster, width, height, label }: { src: string; poster: string; width: number; height: number; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return (
    <div className="relative">
      <video ref={ref} controls={started} playsInline preload="none" poster={poster} width={width} height={height} onPlay={() => setStarted(true)} className="block h-auto w-full rounded-sm bg-ink">
        <source src={src} type="video/mp4" />
        Your browser can&apos;t play this video.
      </video>
      {!started && (
        <button
          type="button"
          aria-label={`Play video: ${label}`}
          onClick={() => { setStarted(true); void ref.current?.play().catch(() => undefined); }}
          className="group absolute inset-0 grid place-items-center rounded-sm bg-black/20 transition-colors hover:bg-black/30 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-highlight"
        >
          <span className="grid size-16 place-items-center rounded-full bg-action text-white shadow-lg transition-transform group-hover:scale-105">
            <Play aria-hidden size={28} className="ml-1" fill="currentColor" />
          </span>
        </button>
      )}
    </div>
  );
}
