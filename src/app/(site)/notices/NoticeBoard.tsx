"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Paperclip, Search } from "lucide-react";
import type { Notice } from "@/lib/notices";

const tags = [["all", "All"], ["important", "Important"], ["exam", "Exam"], ["holiday", "Holiday"], ["event", "Event"], ["general", "General"]] as const;
const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

export function NoticeBoard({ notices }: { notices: Notice[] }) {
  const [tag, setTag] = useState<string>("all");
  const [q, setQ] = useState("");
  const list = useMemo(() => notices.filter((n) => (tag === "all" || n.tag === tag) && (!q || `${n.title} ${n.desc ?? ""}`.toLowerCase().includes(q.toLowerCase()))), [notices, tag, q]);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter notices" className="flex flex-wrap gap-2">
          {tags.map(([k, l]) => {
            const count = k === "all" ? notices.length : notices.filter((n) => n.tag === k).length;
            return (
              <button key={k} type="button" onClick={() => setTag(k)} aria-pressed={tag === k} className={`rounded-sm border px-3.5 py-2 text-[.95rem] font-medium transition-colors ${tag === k ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand"}`}>
                {l} <span className="opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">Search notices</span>
          <Search aria-hidden size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notices" className="w-full rounded-sm border border-line bg-white py-2.5 pr-3 pl-10 outline-none focus:border-brand" />
        </label>
      </div>
      {list.length ? (
        <ul>
          <AnimatePresence initial={false}>
            {list.map((n) => (
              <m.li key={n.id} id={n.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="border-t border-line">
                <Link href={`/notices/${n.id}`} className="group grid gap-1 py-5 sm:grid-cols-[150px_1fr]">
                  <span className="text-ink-2">{fmt(n.date)}</span>
                  <span>
                    <span className="mr-2 inline-block rounded-sm bg-paper px-2 py-0.5 text-[.85rem] font-semibold text-accent-ink">{tags.find((t) => t[0] === n.tag)?.[1]}</span>
                    <strong className="text-[1.15rem] font-semibold transition-colors group-hover:text-action">{n.title}</strong>
                    {n.desc && <span className="mt-1 block text-ink-2">{n.desc}</span>}
                    {n.fileUrl && <span className="mt-1 inline-flex items-center gap-1 text-[.95rem] text-brand"><Paperclip aria-hidden size={15} /> {n.fileName || "Attachment"}</span>}
                  </span>
                </Link>
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <p className="rounded-sm border border-dashed border-line p-8 text-ink-2">No notices match. Try another category or clear the search.</p>
      )}
    </div>
  );
}
