"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { nav, quickLinks, site } from "@/lib/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const close = () => setClosing(true);

  // Hide the header while scrolling down, bring it back on the slightest scroll up.
  // Plain CSS transitions and a passive listener: no animation library on every page.
  useEffect(() => {
    let prev = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 400 && y > prev && !open);
      prev = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && open && setClosing(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div role="region" aria-label="Phone and quick links" className="border-b-[3px] border-highlight bg-brand text-[0.9rem] text-[#e6ecf5]">
        <div className="wrap flex justify-between gap-4 py-1.5">
          <a href={`tel:${site.phones[0].tel}`} data-track="phone_click" className="inline-flex items-center gap-2 hover:underline">
            <Phone aria-hidden size={14} /> Call the office: {site.phones[0].display}
          </a>
          <nav aria-label="Quick links" className="hidden gap-5 sm:flex">
            {quickLinks.map((l) => (
              <Link key={l.href} href={l.href} className="hover:underline">{l.label}</Link>
            ))}
          </nav>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 border-b transition-[translate,background,box-shadow,border-color] duration-300 ease-(--ease-out-expo) ${hidden ? "-translate-y-full" : ""} ${scrolled ? "border-line/80 bg-white/80 shadow-[0_8px_30px_-12px_rgba(15,36,71,.25)] backdrop-blur-xl" : "border-line bg-paper"}`}
      >
        <div className="wrap flex h-[76px] items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-3" aria-label={`${site.shortName}, home`}>
            <Image src="/images/brand/aksd-logo.jpg" alt="" width={50} height={50} loading="eager" className="rounded-full bg-white" />
            <span>
              <b className="block font-display text-[1.04rem] leading-tight text-brand">{site.shortName}</b>
              <span className="hidden text-sm text-ink-2 sm:block">Deoghar, Jharkhand</span>
            </span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {nav.map((l) => (
              <Link key={l.href} href={l.href} className="group relative font-medium text-ink hover:text-brand">
                {l.label}
                <span aria-hidden className="absolute -bottom-1 left-0 h-0.5 w-full origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            ))}
            <Link href="/admissions" className="rounded-sm bg-action px-4 py-2.5 font-semibold text-white transition-colors hover:bg-action-2">
              Admissions {site.admissionSession}
            </Link>
          </nav>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-sm border border-line px-3 py-2 font-semibold text-brand lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <Menu aria-hidden size={18} /> Menu
          </button>
        </div>
      </header>

      {open && (
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className={`fixed inset-0 z-[70] flex flex-col bg-brand text-white lg:hidden ${closing ? "menu-close" : "menu-open"}`}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && closing) {
                setOpen(false);
                setClosing(false);
              }
            }}
          >
            <div className="wrap flex h-[76px] w-full items-center justify-between">
              <span className="font-display text-lg">{site.shortName}</span>
              <button type="button" onClick={close} className="inline-flex items-center gap-2 rounded-sm border border-white/30 px-3 py-2 font-semibold">
                <X aria-hidden size={18} /> Close
              </button>
            </div>
            <nav aria-label="Mobile" className="wrap mt-6 flex w-full flex-col">
              {[...nav, { href: "/admissions", label: `Admissions ${site.admissionSession}` }, ...quickLinks].map((l, i) => (
                <div key={l.href} className="menu-item" style={{ animationDelay: `${120 + i * 40}ms` }}>
                  <Link href={l.href} onClick={() => { setOpen(false); setClosing(false); }} className="block border-b border-white/15 py-3.5 font-display text-2xl">
                    {l.label}
                  </Link>
                </div>
              ))}
            </nav>
            <div className="wrap mt-auto w-full pb-10">
              <a href={`tel:${site.phones[0].tel}`} data-track="phone_click" className="flex items-center justify-center gap-2 rounded-sm bg-action py-4 font-semibold">
                <Phone aria-hidden size={18} /> Call {site.phones[0].display}
              </a>
            </div>
          </div>
        )}
    </>
  );
}
