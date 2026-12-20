"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Printer, Search } from "lucide-react";
import { findResult, getResultSets, type ResultRow, type ResultSet } from "@/lib/results";
import { site } from "@/lib/site";
import { track } from "@/lib/track";
import logo from "@public/images/brand/aksd-logo.jpg";

const TERMS = [
  { v: "Term 1", l: "Term 1 (First Terminal)" },
  { v: "Term 2", l: "Term 2 (Second Terminal)" },
  { v: "Annual", l: "Annual Examination" },
];
const CLASSES = ["Nursery", "LKG", "UKG", ...Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`)];
const PASS = 33;
const input = "w-full rounded-sm border border-line bg-white px-3.5 py-3 outline-none transition-colors focus:border-brand disabled:bg-paper disabled:text-ink-2";

function field(row: ResultRow, ...keys: string[]) {
  for (const k of keys) for (const rk of Object.keys(row)) if (rk.toLowerCase().trim() === k) return row[rk] ?? "";
  return "";
}
function grade(n: number) {
  return n >= 91 ? "A+" : n >= 76 ? "A" : n >= 61 ? "B" : n >= 45 ? "C" : n >= 33 ? "D" : "F";
}

export function ResultLookup() {
  const [sets, setSets] = useState<ResultSet[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [term, setTerm] = useState("");
  const [cls, setCls] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [found, setFound] = useState<{ row: ResultRow; set: ResultSet } | null>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getResultSets().then(setSets).catch(() => { setLoadError(true); setSets([]); });
  }, []);

  // If one class has more than one session uploaded for a term, the newest wins.
  const set = sets?.filter((r) => r.term === term && r.className === cls).sort((a, b) => String(b.session).localeCompare(String(a.session)))[0];
  const released = new Set(sets?.map((r) => r.term));
  const notReleased = term && cls && sets && !set;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!set || busy) return;
    const fd = new FormData(e.currentTarget);
    const roll = String(fd.get("roll") ?? "").trim();
    const father = String(fd.get("father") ?? "").trim();
    if (!roll || !father) return setMsg("Enter both the roll number and the father's first name.");
    setBusy(true); setMsg(""); setFound(null);
    try {
      const row = await findResult(set, roll, father);
      track("result_lookup", { outcome: row ? "found" : "not_found", exam: set.term }); // never the roll number or name
      if (!row) setMsg(`No result found for roll number ${roll} with that father's name in ${set.className}. Check the spelling on the report card.`);
      else {
        setFound({ row, set });
        requestAnimationFrame(() => sheet.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    } catch {
      setMsg("The result service could not be reached. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="print:hidden">
        {/* Fixed-height status row, so nothing jumps when the list arrives. */}
        <div className="mb-8 min-h-[4.5rem]">
          <ul aria-label="Result status" className="flex flex-wrap gap-2">
            {TERMS.map((t) => (
              <li key={t.v} className={`rounded-sm border px-3.5 py-1.5 text-[.95rem] ${released.has(t.v) ? "border-[#15803d]/40 bg-[#15803d]/10 text-[#166534]" : "border-line bg-white text-ink-2"}`}>
                {t.v}: {sets === null ? "checking…" : loadError ? "unavailable" : released.has(t.v) ? "available" : "not yet released"}
              </li>
            ))}
          </ul>
          {loadError && <p role="alert" className="mt-2 text-[.95rem] text-action">Results could not be loaded. Please refresh the page.</p>}
        </div>

        <form onSubmit={onSubmit} className="grid gap-5 rounded-sm border border-line bg-white p-6 shadow-[0_20px_50px_-30px_rgba(15,36,71,.35)] sm:grid-cols-2 sm:p-8" noValidate>
          <label className="block">
            <span className="mb-1.5 block font-medium">Examination</span>
            <select value={term} onChange={(e) => { setTerm(e.target.value); setCls(""); setFound(null); setMsg(""); }} className={input}>
              <option value="">Choose an exam</option>
              {TERMS.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block font-medium">Class</span>
            <select value={cls} disabled={!term} onChange={(e) => { setCls(e.target.value); setFound(null); setMsg(""); }} className={input}>
              <option value="">Choose a class</option>
              {CLASSES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block font-medium">Roll number</span>
            <input name="roll" inputMode="numeric" autoComplete="off" disabled={!set} className={input} />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-medium">Father&apos;s first name</span>
            <input name="father" autoComplete="off" placeholder="As on the report card" disabled={!set} className={input} />
          </label>
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
            <button type="submit" disabled={!set || busy} className="inline-flex items-center gap-2 rounded-sm bg-action px-6 py-3.5 font-semibold leading-none text-white transition-colors hover:bg-action-2 disabled:opacity-50">
              <Search aria-hidden size={18} /> {busy ? "Searching…" : "Show result"}
            </button>
            {set && <span className="text-ink-2">Session {set.session}</span>}
          </div>
          <div aria-live="polite" className="sm:col-span-2">
            {notReleased && <p className="text-ink-2">Results for {cls} ({term}) have not been released yet. Please check back later.</p>}
            {msg && <p className="text-action">{msg}</p>}
          </div>
        </form>
        <p className="mt-4 text-[.92rem] text-ink-2">Only someone with the roll number and father&apos;s name can open a result. Lists of students are never shown.</p>
      </div>

      <AnimatePresence>
        {found && (
          <m.div ref={sheet} key={found.set.id + JSON.stringify(found.row).length} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="mt-12 scroll-mt-28">
            <Marksheet row={found.row} set={found.set} />
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Marksheet({ row, set }: { row: ResultRow; set: ResultSet }) {
  const name = String(field(row, "name", "student name") || "Student");
  const marks = set.subjectCols.map((s) => Number(row[s])).filter((n) => !isNaN(n));
  const total = field(row, "total", "total marks") || marks.reduce((a, b) => a + b, 0);
  const pct = parseFloat(String(field(row, "%", "percentage")));
  const grades: [string, string][] = [];
  for (const [label, key] of [["Drawing", "drawing"], ["Writing", "writing"]] as const) {
    const v = field(row, key);
    if (v !== "") grades.push([label, String(v)]);
  }
  for (const s of set.gradingCols) {
    const v = row[s];
    if (v === undefined || v === null || v === "") continue;
    grades.push([s, isNaN(Number(v)) ? String(v).toUpperCase() : grade(Number(v))]);
  }
  const remark = field(row, "remark", "remarks");
  const info: [string, string][] = [
    ["Student", name],
    ["Father's name", String(field(row, "father's name", "father name") || "–")],
    ["Class", `${set.className}${field(row, "section") ? `, Section ${field(row, "section")}` : ""}`],
    ["Roll number", String(field(row, "roll number", "roll no") || "–")],
    ["Examination", set.term],
    ["Session", set.session || "–"],
  ];

  return (
    <article aria-label={`${name}, marksheet`} className="overflow-hidden rounded-sm border border-line bg-white print:border-0">
      <header className="flex flex-wrap items-center gap-4 bg-brand p-5 text-white sm:p-6">
        <Image src={logo} alt="" width={56} height={56} className="rounded-full bg-white p-0.5" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-[1.2rem] leading-tight sm:text-[1.4rem]">{site.name}</p>
          <p className="text-[.9rem] text-[#d6dfee]">{site.address.line1}, {site.address.line2} {site.address.postalCode}</p>
        </div>
        <p className="rounded-sm border border-white/30 px-3 py-2 text-center text-[.85rem] leading-tight">Report card<br /><b>Web copy</b></p>
      </header>

      <dl className="grid gap-px bg-line sm:grid-cols-3">
        {info.map(([k, v]) => (
          <div key={k} className="bg-white px-5 py-3">
            <dt className="text-[.85rem] text-ink-2">{k}</dt>
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-left">
          <caption className="bg-paper px-5 py-3 text-left font-semibold">{set.term} marks. Full marks 100 each, pass mark {PASS}.</caption>
          <thead>
            <tr className="border-y border-line text-[.9rem] text-ink-2">
              <th scope="col" className="px-5 py-2.5 font-medium">Subject</th>
              <th scope="col" className="px-5 py-2.5 font-medium">Marks</th>
              <th scope="col" className="px-5 py-2.5 font-medium">Highest in class</th>
            </tr>
          </thead>
          <tbody>
            {set.subjectCols.map((s) => {
              const v = row[s];
              const n = Number(v);
              const shown = v === "" || v === null || v === undefined || String(v).toLowerCase() === "na" ? "NA" : isNaN(n) ? String(v).toUpperCase() : n;
              return (
                <tr key={s} className="border-b border-line">
                  <th scope="row" className="px-5 py-2.5 font-semibold">{s}</th>
                  <td className={`px-5 py-2.5 tabular-nums ${typeof shown === "number" && shown < PASS ? "font-semibold text-action" : ""}`}>{shown}</td>
                  <td className="px-5 py-2.5 tabular-nums text-ink-2">{set.highest[s] ?? "–"}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-brand/5 font-semibold">
              <th scope="row" className="px-5 py-3">Total</th>
              <td className="px-5 py-3 tabular-nums">{String(total)}</td>
              <td className="px-5 py-3 text-ink-2">out of {set.subjectCols.length * 100}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <dl className="grid grid-cols-3 gap-px bg-line">
        {[
          ["Percentage", isNaN(pct) ? "–" : `${pct.toFixed(2)}%`],
          ["Class rank", String(field(row, "rank") || "–")],
          ["Attendance", String(field(row, "attendance") || "–")],
        ].map(([k, v]) => (
          <div key={k} className="bg-white px-5 py-4 text-center">
            <dd className="font-display text-[1.6rem] leading-none text-brand">{v}</dd>
            <dt className="mt-1 text-[.85rem] text-ink-2">{k}</dt>
          </div>
        ))}
      </dl>

      {grades.length > 0 && (
        <div className="border-t border-line px-5 py-4">
          <p className="mb-2 font-semibold">Graded subjects</p>
          <ul className="flex flex-wrap gap-2">
            {grades.map(([k, v]) => <li key={k} className="rounded-sm bg-paper px-3 py-1.5">{k}: <b>{v}</b></li>)}
          </ul>
        </div>
      )}
      {remark !== "" && <p className="border-t border-line px-5 py-4"><b>Remarks:</b> {String(remark)}</p>}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper px-5 py-3 text-[.9rem] text-ink-2">
        <span>Web copy. The signed report card from the school is the official record.</span>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 font-semibold text-brand hover:text-action print:hidden">
          <Printer aria-hidden size={18} /> Print or save as PDF
        </button>
      </footer>
    </article>
  );
}
