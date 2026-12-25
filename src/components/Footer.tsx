import Link from "next/link";
import { site } from "@/lib/site";

const cols = [
  { h: "School", links: [["/about", "About us"], ["/about/vision", "Our vision"], ["/about/principal-message", "Principal's message"], ["/faculty", "Faculty"], ["/achievements", "Achievements"], ["/facilities", "Facilities"]] },
  { h: "Students and parents", links: [["/admissions", "Admissions"], ["/fees", "Fee structure"], ["/results", "Results"], ["/notices", "Notices"], ["/news", "News"], ["/downloads", "Downloads"], ["/gallery", "Gallery"]] },
];

export function Footer() {
  return (
    <footer className="border-t-4 border-highlight bg-blue-ink pt-16 pb-7 text-[.97rem] text-[#c9d4e6]">
      <div className="wrap">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <h2 className="mb-3 text-[1.1rem] text-white">{site.name}</h2>
            <p>{site.address.line1}, {site.address.line2}, {site.address.region} {site.address.postalCode}</p>
            <p className="mt-2">{site.phones.map((p, i) => <span key={p.tel}>{i > 0 && ", "}<a href={`tel:${p.tel}`} data-track="phone_click" className="hover:underline">{p.display}</a></span>)}</p>
            <p lang="hi" className="mt-4 font-display text-[1.15rem] text-white">{site.values}</p>
          </div>
          {cols.map((c) => (
            <div key={c.h}>
              <h2 className="mb-3 text-[1.05rem] text-white">{c.h}</h2>
              <ul className="space-y-1.5">{c.links.map(([href, label]) => <li key={href}><Link href={href} className="hover:underline">{label}</Link></li>)}</ul>
            </div>
          ))}
          <div>
            <h2 className="mb-3 text-[1.05rem] text-white">Follow</h2>
            <ul className="space-y-1.5">
              <li><a href={site.social.youtube} rel="noopener" target="_blank" className="hover:underline">YouTube</a></li>
              <li><a href={site.social.facebook} rel="noopener" target="_blank" className="hover:underline">Facebook</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap justify-between gap-4 border-t border-white/15 pt-5 text-[.88rem] text-[#9db0cc]">
          <span>JAC code {site.jacCode}. UDISE {site.udise}. {site.society}, Reg. {site.societyReg}.</span>
          <span>© {2026} {site.shortName}</span>
        </div>
      </div>
    </footer>
  );
}
