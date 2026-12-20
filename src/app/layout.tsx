import type { Metadata, Viewport } from "next";
import { Eczar, Mukta } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { ogImage } from "@/lib/seo";

// Both typefaces cover English and Hindi (Devanagari). next/font self-hosts them.
const eczar = Eczar({ subsets: ["latin", "devanagari"], weight: ["500", "600", "700"], variable: "--font-eczar", display: "swap" });
const mukta = Mukta({ subsets: ["latin", "devanagari"], weight: ["400", "500", "600", "700"], variable: "--font-mukta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.shortName}, Deoghar | ${site.name}`, template: `%s | ${site.shortName}, Deoghar` },
  description: `AKSD Residential School is a JAC-affiliated co-educational day and residential school in Deoghar, Jharkhand, for Nursery to Class 10, on a 3-acre campus near Trikut Pahar. Admissions open for ${site.admissionSession}.`,
  applicationName: site.shortName,
  openGraph: { type: "website", siteName: site.shortName, locale: "en_IN", images: [ogImage] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/favicon.ico", apple: "/images/brand/aksd-logo.jpg" },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
};

export const viewport: Viewport = { themeColor: "#14315c" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${eczar.variable} ${mukta.variable}`}>
      <body>
        {children}
      </body>
    </html>
  );
}
