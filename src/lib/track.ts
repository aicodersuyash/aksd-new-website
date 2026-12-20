// Analytics helper (Google Analytics 4 / Google Tag Manager).
// RULE: never pass names, phone numbers, roll numbers, messages or any other personal
// or student data here. Only fixed labels such as the form type or link kind.
type Params = Record<string, string | number | boolean>;
type W = { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };

const ALLOWED = /^[a-z0-9_ .:/-]{0,100}$/i;

export function track(name: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  // Belt and braces: drop any value that looks like free text, a phone number or an email.
  const safe = Object.fromEntries(Object.entries(params).filter(([, v]) => typeof v !== "string" || (ALLOWED.test(v) && !/\d{6,}|@/.test(v))));
  const w = window as unknown as W;
  if (w.gtag) w.gtag("event", name, safe);
  else w.dataLayer?.push({ event: name, ...safe });
}
