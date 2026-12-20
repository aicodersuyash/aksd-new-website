"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
import { track } from "@/lib/track";

// Google Analytics 4 (NEXT_PUBLIC_GA_ID) or Google Tag Manager (NEXT_PUBLIC_GTM_ID).
// Nothing loads until one of them is set. Privacy:
// - Consent Mode v2: analytics cookies are OFF until the visitor allows them; until then
//   Google only receives cookieless, anonymous pings. Advertising storage is always off.
// - Google signals and ad personalisation are disabled.
// - Only fixed event labels are sent (see lib/track.ts); never form contents.
// - The admin dashboard has no analytics at all (this component is only in the public layout).
const GA = process.env.NEXT_PUBLIC_GA_ID;
const GTM = process.env.NEXT_PUBLIC_GTM_ID;
const KEY = "aksd-analytics-consent";

export function Analytics() {
  const [choice, setChoice] = useState<"granted" | "denied" | "unset" | null>(null);

  useEffect(() => {
    if (!GA && !GTM) return;
    const saved = localStorage.getItem(KEY);
    const c = saved === "granted" || saved === "denied" ? saved : "unset";
    queueMicrotask(() => setChoice(c));
    if (c === "granted") consent("granted");

    // One listener tracks calls, directions, downloads, videos and outbound links.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLElement>("a,button");
      if (!a) return;
      const label = a.dataset.track;
      const href = a instanceof HTMLAnchorElement ? a.href : "";
      if (label) return track(label, { link_location: location.pathname });
      if (href.startsWith("tel:")) return track("phone_click", { link_location: location.pathname });
      if (/google\.[a-z.]+\/maps/.test(href)) return track("directions_click", { link_location: location.pathname });
      if (href && new URL(href).host !== location.host) track("outbound_click", { link_domain: new URL(href).host });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  if (!GA && !GTM) return null;

  function decide(v: "granted" | "denied") {
    localStorage.setItem(KEY, v);
    setChoice(v);
    consent(v);
  }

  const defaults = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',false);`;

  return (
    <>
      <Script id="consent-defaults" strategy="afterInteractive">{defaults}</Script>
      {GTM ? (
        <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');`}</Script>
      ) : (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`gtag('js',new Date());gtag('config','${GA}',{allow_google_signals:false,allow_ad_personalization_signals:false});`}</Script>
        </>
      )}
      {choice === "unset" && (
        <div role="region" aria-label="Cookie notice" className="fixed inset-x-3 bottom-3 z-[70] mx-auto flex max-w-2xl flex-wrap items-center gap-x-5 gap-y-3 rounded-sm border border-line bg-white px-5 py-3.5 text-[.95rem] shadow-[0_16px_40px_-20px_rgba(15,36,71,.45)]">
          <p className="min-w-0 flex-1 basis-64">We use cookies to understand how visitors use this website.</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => decide("granted")} className="rounded-sm bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-2">Accept</button>
            <button type="button" onClick={() => decide("denied")} className="rounded-sm border border-line px-4 py-2 font-semibold hover:border-brand">Decline</button>
          </div>
        </div>
      )}
    </>
  );
}

function consent(v: "granted" | "denied") {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  w.gtag?.("consent", "update", { analytics_storage: v });
}
