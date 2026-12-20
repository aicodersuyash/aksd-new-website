import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { getLatestNotices, tagLabel } from "@/lib/notices";
import { site } from "@/lib/site";
import { admissionSteps } from "@/lib/admissions";

const steps = admissionSteps;

async function NoticeList() {
  const notices = await getLatestNotices(3);
  if (!notices.length) return <p className="py-4 text-ink-2">New notices will appear here.</p>;
  return (
    <ul>
      {notices.map((n, i) => {
        const d = n.date ? new Date(n.date) : null;
        return (
          <Reveal as="li" key={n.id} delay={i * 0.08} className="border-t border-line first:border-t-0">
            <Link href={`/notices/${n.id}`} className="group grid grid-cols-[64px_1fr] gap-4 py-4">
              <span className="border-r border-line pr-3 text-center font-display leading-none text-brand">
                <b className="block text-[1.7rem]">{d ? d.getDate().toString().padStart(2, "0") : "–"}</b>
                <small className="font-sans text-sm text-ink-2">{d ? d.toLocaleString("en-IN", { month: "short" }) : ""}</small>
              </span>
              <span>
                <strong className="block font-semibold transition-colors group-hover:text-action">{n.title}</strong>
                <em className="line-clamp-1 text-[.92rem] not-italic text-ink-2">{tagLabel[n.tag]}{n.desc ? `. ${n.desc}` : ""}</em>
              </span>
            </Link>
          </Reveal>
        );
      })}
    </ul>
  );
}

function NoticeSkeleton() {
  return (
    <ul aria-hidden>
      {[0, 1, 2].map((i) => (
        <li key={i} className="grid grid-cols-[64px_1fr] gap-4 border-t border-line py-4 first:border-t-0">
          <span className="h-10 animate-pulse rounded-sm bg-line" />
          <span className="space-y-2"><span className="block h-4 w-3/4 animate-pulse rounded-sm bg-line" /><span className="block h-3 w-1/2 animate-pulse rounded-sm bg-line" /></span>
        </li>
      ))}
    </ul>
  );
}

export function AdmissionsNotices() {
  return (
    <section id="admissions" className="pt-14 pb-24">
      <div className="wrap grid gap-16 lg:grid-cols-[1.15fr_1fr]">
        <Reveal>
          <h2 className="h2-size">Admissions are open for {site.admissionSession}</h2>
          <p className="lede mt-4">Nursery to Class 10. Children can join as day scholars, travelling on our school buses, or live on campus in the separate boys&apos; and girls&apos; hostels.</p>
          <ol className="mt-7 mb-8">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.t} delay={0.1 + i * 0.08} className="grid grid-cols-[44px_1fr] gap-3.5 border-t border-line py-4">
                <span className="font-display text-2xl leading-none text-accent-ink">{i + 1}</span>
                <span>
                  <b className="block font-semibold">{s.t}</b>
                  <span className="text-[.98rem] text-ink-2">{s.d}</span>
                </span>
              </Reveal>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button href="/admissions#enquiry">Send an admission enquiry</Button>
            <a href={`tel:${site.phones[0].tel}`} data-track="phone_click" className="font-semibold text-action underline underline-offset-4">or call {site.phones[0].display}</a>
          </div>
        </Reveal>

        <Reveal delay={0.15} className="self-start rounded-sm border border-line bg-white p-7 shadow-[0_20px_50px_-30px_rgba(15,36,71,.35)]">
          <div id="notices" className="mb-1 flex items-center justify-between">
            <h2 className="text-[1.6rem]">Notices</h2>
            <span className="relative flex h-2.5 w-2.5" title="Updated by the school office">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
            </span>
          </div>
          <Suspense fallback={<NoticeSkeleton />}>
            <NoticeList />
          </Suspense>
          <p className="mt-4"><Link href="/notices" className="font-semibold text-action underline underline-offset-4">See all notices</Link></p>
        </Reveal>
      </div>
    </section>
  );
}
