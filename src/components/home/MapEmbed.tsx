"use client";
import Image from "next/image";
import { useState } from "react";
import { MapPin } from "lucide-react";
import gate from "@public/images/campus/aksd-school-entrance-gate.jpg";

/** Google Maps loads only after a tap, so the heavy map script never slows the page. */
export function MapEmbed({ query }: { query: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="relative min-h-[380px] overflow-hidden rounded-sm bg-line">
      {on ? (
        <iframe
          title="Map to AKSD Residential School"
          src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 block w-full text-left">
          <Image src={gate} alt="" fill sizes="(min-width:1024px) 600px, 100vw" placeholder="blur" className="object-cover brightness-[.8] grayscale-[.3] transition-all duration-500 group-hover:brightness-[.7]" />
          <span className="absolute bottom-6 left-6 flex max-w-[320px] items-start gap-3 rounded-sm bg-white p-4 text-ink shadow-[0_10px_30px_-10px_rgba(0,0,0,.4)]">
            <MapPin aria-hidden className="mt-0.5 shrink-0 text-action" />
            <span><b className="block">Show the map</b><span className="text-[.95rem] text-ink-2">Tap to load Google Maps.</span></span>
          </span>
        </button>
      )}
    </div>
  );
}
