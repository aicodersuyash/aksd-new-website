"use client";
// Publishes exam results securely. Ported from the tested results-sync page
// (aksd-results-fix/site/results-sync.html); the logic is unchanged.
//   results/{id}       full class sheet, admin-only (written by the upload screen or the old admin panel)
//   resultSets/{id}    public metadata: term, class, session, subject lists, class-highest marks
//   resultLookup/{key} one student's row, key = SHA-256(session|term|class|roll|father's first name)
import { collection, doc, getDocs, query, serverTimestamp, where, writeBatch, type WriteBatch } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { lookupKey, normFatherFirstName, normRoll } from "@/lib/results";

export type Row = Record<string, string | number>;
export type SubjectOrder = { name: string; order: number; section: "marks" | "grading" }[];
export type ResultDoc = { id: string; term?: string; className?: string; session?: string; published?: boolean; parsedData?: Row[]; subjectOrder?: SubjectOrder; fileName?: string; studentCount?: number; uploadedAt?: unknown };

export const FIXED = ["roll number", "roll no", "name", "student name", "father's name", "father name", "mother's name", "mother name", "class", "section", "drawing", "writing", "total", "total marks", "%", "percentage", "attendance", "remark", "remarks", "rank"];

export function getField(row: Row, ...keys: string[]) {
  for (const k of keys) for (const rk of Object.keys(row)) if (rk.toLowerCase().trim() === k.toLowerCase()) return row[rk];
  return "";
}

export function buildMeta(set: ResultDoc, rows: Row[]) {
  const allKeys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const matchKey = (name: string) => (allKeys.includes(name) ? name : allKeys.find((k) => k.toLowerCase().trim() === name.toLowerCase().trim()) ?? name);
  let subjectCols: string[], gradingCols: string[];
  if (Array.isArray(set.subjectOrder) && set.subjectOrder.length) {
    const sorted = set.subjectOrder.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    subjectCols = sorted.filter((s) => s.section !== "grading").map((s) => matchKey(s.name));
    gradingCols = sorted.filter((s) => s.section === "grading").map((s) => matchKey(s.name));
  } else {
    subjectCols = Object.keys(rows[0] ?? {}).filter((h) => !FIXED.includes(h.toLowerCase().trim()));
    gradingCols = [];
  }
  const isEmpty = (col: string) => {
    const n = col.trim();
    if (!n || /^_+\s*empty/i.test(n) || /^unnamed/i.test(n)) return true;
    return rows.every((r) => { const v = r[col]; if (v === undefined || v === null) return true; const s = String(v).trim().toLowerCase(); return s === "" || s === "na" || s === "n/a"; });
  };
  subjectCols = subjectCols.filter((c) => !isEmpty(c));
  gradingCols = gradingCols.filter((c) => !isEmpty(c));
  const highest: Record<string, number> = {};
  for (const sub of subjectCols) {
    const max = Math.max(...rows.map((r) => Number(r[sub])).filter((v) => !isNaN(v) && v > 0));
    highest[sub] = isFinite(max) ? max : 100;
  }
  return { term: set.term ?? "", className: set.className ?? "", session: set.session ?? "", published: set.published !== false, subjectCols, gradingCols, highest, studentCount: rows.length };
}

export type PlanItem = { id: string; meta: ReturnType<typeof buildMeta>; lookups: { key: string; row: Row }[]; skipped: string[] };

export async function planSets(sets: ResultDoc[]): Promise<PlanItem[]> {
  const plan: PlanItem[] = [];
  for (const set of sets) {
    const rows = Array.isArray(set.parsedData) ? set.parsedData : [];
    const meta = buildMeta(set, rows);
    const lookups: PlanItem["lookups"] = [], skipped: string[] = [], seen = new Map<string, string>();
    for (const row of rows) {
      const roll = getField(row, "roll number", "roll no");
      const father = getField(row, "father's name", "father name");
      const name = String(getField(row, "name", "student name") || "(no name)");
      if (!normRoll(roll) || !normFatherFirstName(father)) { skipped.push(`${name}: missing roll number or father's name`); continue; }
      const key = await lookupKey({ session: meta.session, term: meta.term, className: meta.className, roll: String(roll), fatherName: String(father) });
      if (seen.has(key)) { skipped.push(`${name}: same roll number and father's first name as ${seen.get(key)}`); continue; }
      seen.set(key, name);
      lookups.push({ key, row });
    }
    plan.push({ id: set.id, meta, lookups, skipped });
  }
  return plan;
}

async function commitInChunks(ops: ((b: WriteBatch) => void)[]) {
  const db = getDb();
  for (let i = 0; i < ops.length; i += 400) {
    const batch = writeBatch(db);
    ops.slice(i, i + 400).forEach((op) => op(batch));
    await batch.commit();
  }
}

/** Makes the public lookups match the class sheets exactly: adds, updates and removes. */
export async function publishPlan(plan: PlanItem[], log: (s: string) => void) {
  const db = getDb();
  const keep = new Set(plan.map((p) => p.id));
  const existing = await getDocs(collection(db, "resultSets"));
  for (const s of existing.docs) {
    if (keep.has(s.id)) continue;
    const old = await getDocs(query(collection(db, "resultLookup"), where("setId", "==", s.id)));
    await commitInChunks([...old.docs.map((d) => (b: WriteBatch) => void b.delete(d.ref)), (b: WriteBatch) => void b.delete(s.ref)]);
    log(`Removed a deleted result set (${old.size} students)`);
  }
  for (const p of plan) {
    const old = await getDocs(query(collection(db, "resultLookup"), where("setId", "==", p.id)));
    const newKeys = new Set(p.lookups.map((l) => l.key));
    const ops: ((b: WriteBatch) => void)[] = old.docs.filter((d) => !newKeys.has(d.id)).map((d) => (b) => void b.delete(d.ref));
    p.lookups.forEach((l) => ops.push((b) => void b.set(doc(db, "resultLookup", l.key), { setId: p.id, published: p.meta.published, row: l.row })));
    ops.push((b) => void b.set(doc(db, "resultSets", p.id), { ...p.meta, syncedAt: serverTimestamp() }));
    await commitInChunks(ops);
    log(`${p.meta.className}, ${p.meta.term} ${p.meta.session}: ${p.lookups.length} students ${p.meta.published ? "published" : "saved (hidden)"}`);
  }
}

/** Turns a spreadsheet (first row = headings) into rows like the old admin panel stored. */
export function sheetToRows(data: unknown[][]): Row[] {
  const [head, ...body] = data;
  if (!head) return [];
  const headers = head.map((h) => String(h ?? "").trim());
  return body
    .map((r) => Object.fromEntries(headers.map((h, i) => [h, cellValue(r[i])]).filter(([h]) => h)) as Row)
    .filter((row) => Object.values(row).some((v) => String(v).trim() !== ""));
}
function cellValue(v: unknown): string | number {
  if (v === null || v === undefined) return "";
  if (typeof v === "number") return Math.round(v * 100) / 100;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v).trim();
}

export function parseCsv(text: string): unknown[][] {
  const out: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); out.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out.map((r) => r.map((v) => (v.trim() !== "" && !isNaN(Number(v)) ? Number(v) : v)));
}
