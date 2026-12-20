// Secure result lookup, used in the browser by /results.
//
// Firestore layout (see aksd-results-fix/README.md):
//   resultSets/{id}    public metadata only: term, className, session, subject lists, class-highest marks
//   resultLookup/{key} ONE student's row. key = SHA-256 of session|term|class|roll|father's first name.
// The rules allow reading a single lookup document by its exact key, never listing them,
// so a result opens only for someone who already knows the roll number and father's name.
// Everything goes through the Firestore REST API (./firestore), so no Firebase SDK is shipped.
// The normalisation below must stay identical to lookup-key.js used by the admin sync page.

import { getDocument, listDocuments } from "./firestore";

export type ResultSet = {
  id: string;
  term: string;
  className: string;
  session: string;
  published?: boolean;
  subjectCols: string[];
  gradingCols: string[];
  highest: Record<string, number | string>;
};
export type ResultRow = Record<string, string | number | boolean | null>;

const PREFIXES = new Set(["mr", "mr.", "shri", "sri", "shree", "late", "md", "md.", "mohd", "dr", "dr.", "sh", "sh."]);
export const normRoll = (v: unknown) => String(v ?? "").trim().replace(/^0+(?=\d)/, "").toLowerCase();
export function normFatherFirstName(v: unknown) {
  const words = String(v ?? "").toLowerCase().replace(/[^a-z\s.]/g, " ").split(/\s+/).filter(Boolean);
  return (words.find((w) => !PREFIXES.has(w)) ?? "").replace(/\./g, "");
}
const norm = (v: unknown) => String(v ?? "").trim().toLowerCase().replace(/\s+/g, " ");

export async function lookupKey(p: { session: string; term: string; className: string; roll: string; fatherName: string }) {
  const raw = ["aksd-v1", norm(p.session), norm(p.term), norm(p.className), normRoll(p.roll), normFatherFirstName(p.fatherName)].join("|");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function getResultSets(): Promise<ResultSet[]> {
  const docs = await listDocuments("resultSets");
  if (docs === null) throw new Error("resultSets not readable");
  return docs.map((d) => ({ subjectCols: [], gradingCols: [], highest: {}, ...d }) as unknown as ResultSet).filter((r) => r.published !== false);
}

/** Returns the student's row, or null when nothing matches (Firestore reports a miss as 403/404). */
export async function findResult(set: ResultSet, roll: string, fatherName: string): Promise<ResultRow | null> {
  const key = await lookupKey({ session: set.session, term: set.term, className: set.className, roll, fatherName });
  const doc = (await getDocument(`resultLookup/${key}`)) as { setId?: string; row?: ResultRow } | null;
  return doc?.setId === set.id && doc.row ? doc.row : null;
}
