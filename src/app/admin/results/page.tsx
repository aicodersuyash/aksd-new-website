"use client";
import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { Btn, DeleteButton, Empty, Field, fmtDate, inputCls, Notice, PageTitle, Panel, useLoad } from "@/components/admin/ui";
import { FIXED, getField, parseCsv, planSets, publishPlan, sheetToRows, type PlanItem, type ResultDoc, type Row, type SubjectOrder } from "@/lib/admin/results-sync";

const TERMS = ["Term 1", "Term 2", "Annual"];
const CLASSES = ["Nursery", "LKG", "UKG", ...Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`)];
type Sec = "marks" | "grading" | "skip";

export default function ResultsAdmin() {
  const [sets, reload] = useLoad<ResultDoc[] | "denied">(async () => {
    try {
      const snap = await getDocs(collection(getDb(), "results"));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ResultDoc, "id">) }));
    } catch {
      return "denied";
    }
  }, []);

  // upload state
  const [rows, setRows] = useState<Row[] | null>(null);
  const [fileName, setFileName] = useState("");
  const [cols, setCols] = useState<{ name: string; sec: Sec }[]>([]);
  const [upMsg, setUpMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // publish state
  const [plan, setPlan] = useState<PlanItem[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  async function readFile(file: File) {
    setUpMsg(null); setRows(null);
    try {
      let data: unknown[][];
      if (/\.csv$/i.test(file.name)) data = parseCsv(await file.text());
      else { const { readSheet } = await import("read-excel-file/browser"); data = (await readSheet(file)) as unknown[][]; }
      const r = sheetToRows(data);
      if (!r.length) return setUpMsg({ kind: "error", text: "The sheet has no rows under the heading row." });
      const headers = Object.keys(r[0]);
      if (!headers.some((h) => ["roll number", "roll no"].includes(h.toLowerCase().trim()))) return setUpMsg({ kind: "error", text: "No “Roll No” column found. The first row must contain the column headings." });
      if (!headers.some((h) => ["father's name", "father name"].includes(h.toLowerCase().trim()))) return setUpMsg({ kind: "error", text: "No “Father's Name” column found. Parents need it to open a result." });
      setRows(r); setFileName(file.name);
      setCols(headers.filter((h) => !FIXED.includes(h.toLowerCase().trim())).map((name) => ({ name, sec: r.every((row) => row[name] === "" || !isNaN(Number(row[name])) || /^(ab|na)$/i.test(String(row[name]))) ? "marks" : "grading" })));
    } catch {
      setUpMsg({ kind: "error", text: "This file could not be read. Save it as .xlsx or .csv and try again." });
    }
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rows || sets === "denied") return;
    const f = new FormData(e.currentTarget);
    const term = String(f.get("term")), className = String(f.get("className")), session = String(f.get("session")).trim();
    if (!/^\d{4}[–-]\d{2}$/.test(session)) return setUpMsg({ kind: "error", text: "Write the session like 2026-27." });
    const subjectOrder: SubjectOrder = cols.filter((c) => c.sec !== "skip").map((c, i) => ({ name: c.name, order: i + 1, section: c.sec as "marks" | "grading" }));
    const data = { term, className, session: session.replace("–", "-"), published: f.get("published") === "on", parsedData: rows, subjectOrder, fileName, studentCount: rows.length, uploadedAt: serverTimestamp() };
    setSaving(true); setUpMsg(null);
    try {
      const same = sets?.find((s) => s.term === term && s.className === className && s.session === data.session);
      if (same) await setDoc(doc(getDb(), "results", same.id), data);
      else await addDoc(collection(getDb(), "results"), data);
      setUpMsg({ kind: "ok", text: `${className} ${term} saved${same ? " (replaced the earlier upload)" : ""}. Now press “Check results” below, then “Publish to website”.` });
      setRows(null); setPlan(null); (e.target as HTMLFormElement).reset(); reload();
    } catch {
      setUpMsg({ kind: "error", text: "Could not save. The sheet may be too large (over about 1 MB) or you are offline." });
    } finally { setSaving(false); }
  }

  async function check() {
    if (!sets || sets === "denied") return;
    setChecking(true); setLog([]);
    try { setPlan(await planSets(sets)); } finally { setChecking(false); }
  }
  async function publish() {
    if (!plan) return;
    setPublishing(true); setLog([]);
    try {
      await publishPlan(plan, (s) => setLog((l) => [...l, s]));
      setLog((l) => [...l, "Done. Parents can now search on the Results page."]);
    } catch (e) {
      setLog((l) => [...l, `Stopped with an error: ${(e as Error).message}`]);
    } finally { setPublishing(false); setPlan(null); }
  }

  if (sets === "denied") return (<><PageTitle title="Results" /><Notice kind="error">Results could not be loaded. Only an admin can open them.</Notice></>);

  return (
    <>
      <PageTitle title="Results" intro="Upload a class sheet, check it, then publish. Parents open a result with the roll number and father's first name; nobody can list other students." />

      <Panel title="1. Upload a class sheet">
        <p className="mb-4 text-[.95rem] text-ink-2">Excel (.xlsx) or CSV. First row: headings, including Roll No, Name and Father&apos;s Name, then one column per subject. Optional: Total, Percentage, Rank, Attendance, Remarks.</p>
        <Field label="Sheet"><input type="file" accept=".xlsx,.csv" onChange={(e) => e.target.files?.[0] && readFile(e.target.files[0])} className={`${inputCls} max-w-md`} /></Field>
        {rows && (
          <form onSubmit={save} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Exam"><select name="term" className={inputCls}>{TERMS.map((t) => <option key={t}>{t}</option>)}</select></Field>
              <Field label="Class"><select name="className" className={inputCls}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field label="Session"><input name="session" required placeholder="2026-27" className={inputCls} /></Field>
            </div>
            <div>
              <p className="mb-2 font-medium">Subjects ({rows.length} students found)</p>
              <ul className="divide-y divide-line rounded-sm border border-line">
                {cols.map((c, i) => (
                  <li key={c.name} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                    <span>{c.name} <span className="text-[.85rem] text-ink-2">e.g. {String(rows[0][c.name] ?? "")}</span></span>
                    <select aria-label={`${c.name} type`} value={c.sec} onChange={(e) => setCols((x) => x.map((y, j) => (j === i ? { ...y, sec: e.target.value as Sec } : y)))} className={`${inputCls} !w-auto !py-1.5`}>
                      <option value="marks">Marks out of 100</option>
                      <option value="grading">Grade only</option>
                      <option value="skip">Don&apos;t show</option>
                    </select>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-[.92rem] text-ink-2">First student: {String(getField(rows[0], "name", "student name"))}, roll {String(getField(rows[0], "roll number", "roll no"))}, father {String(getField(rows[0], "father's name", "father name"))}.</p>
            <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked /> Show on the website after publishing</label>
            <Btn type="submit" busy={saving}>Save class sheet</Btn>
          </form>
        )}
        {upMsg && <div className="mt-4"><Notice kind={upMsg.kind}>{upMsg.text}</Notice></div>}
      </Panel>

      <div className="mt-6">
        <Panel title="2. Class sheets">
          {sets === null ? <p className="text-ink-2">Loading…</p> : sets.length === 0 ? <Empty>No class sheets yet.</Empty> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[.95rem]">
                <thead><tr className="border-b border-line text-ink-2"><th className="py-2 font-medium">Class</th><th className="font-medium">Exam</th><th className="font-medium">Session</th><th className="font-medium">Students</th><th className="font-medium">Uploaded</th><th className="font-medium">On website</th><th /></tr></thead>
                <tbody>
                  {sets.slice().sort((a, b) => String(b.session).localeCompare(String(a.session)) || CLASSES.indexOf(a.className ?? "") - CLASSES.indexOf(b.className ?? "")).map((s) => (
                    <tr key={s.id} className="border-b border-line">
                      <td className="py-2 font-semibold">{s.className}</td><td>{s.term}</td><td>{s.session}</td><td>{s.studentCount ?? s.parsedData?.length ?? 0}</td><td className="text-ink-2">{fmtDate(s.uploadedAt)}</td>
                      <td><label className="flex items-center gap-2"><input type="checkbox" checked={s.published !== false} onChange={async (e) => { await updateDoc(doc(getDb(), "results", s.id), { published: e.target.checked }); setPlan(null); reload(); }} /> {s.published !== false ? "Shown" : "Hidden"}</label></td>
                      <td className="text-right"><DeleteButton onDelete={async () => { await deleteDoc(doc(getDb(), "results", s.id)); setPlan(null); reload(); }} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 text-[.9rem] text-ink-2">Changes here (new sheets, show or hide, delete) reach parents only after you publish below.</p>
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="3. Check and publish">
          <div className="flex flex-wrap gap-2">
            <Btn kind="line" busy={checking} onClick={check}>Check results</Btn>
            <Btn busy={publishing} disabled={!plan} onClick={publish}>Publish to website</Btn>
          </div>
          {plan && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[.95rem]">
                <thead><tr className="border-b border-line text-ink-2"><th className="py-2 font-medium">Class</th><th className="font-medium">Exam</th><th className="font-medium">Ready</th><th className="font-medium">Needs fixing in the sheet</th></tr></thead>
                <tbody>
                  {plan.map((p) => (
                    <tr key={p.id} className="border-b border-line align-top">
                      <td className="py-2 font-semibold">{p.meta.className}{p.meta.published ? "" : " (hidden)"}</td><td>{p.meta.term} {p.meta.session}</td>
                      <td className="text-[#166534]">{p.lookups.length}</td>
                      <td className={p.skipped.length ? "text-action" : "text-ink-2"}>{p.skipped.length ? p.skipped.map((s) => <div key={s}>{s}</div>) : "Nothing"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {log.length > 0 && <pre className="mt-4 whitespace-pre-wrap rounded-sm bg-paper p-3 text-[.9rem]">{log.join("\n")}</pre>}
        </Panel>
      </div>
    </>
  );
}
