import type { Metadata } from "next";

// Shared Open Graph settings. Pages spread `og(path)` into their metadata so every
// shared link has the right URL, title and preview image.
export const ogImage = {
  url: "/images/og/aksd-residential-school-deoghar.jpg",
  width: 1200,
  height: 630,
  alt: "Morning yoga at AKSD Residential School with Trikut Pahar behind",
};

export function og(path: string, extra: NonNullable<Metadata["openGraph"]> = {}): NonNullable<Metadata["openGraph"]> {
  return { type: "website", siteName: "AKSD Residential School", locale: "en_IN", url: path, images: [ogImage], ...extra };
}
