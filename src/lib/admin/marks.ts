// Marks entry: admins open a "sheet" for a class and exam, teachers fill it in,
// and the admin sends the finished sheet to Results, where it is checked and published.
//
//   sheets/{id}                     { className, term, session, subjects: Subject[], locked, createdAt, ... }
//   sheets/{id}/students/{studentId} { roll, name, father, s_MATHS: "78", s_ART: "A", updatedAt, updatedBy }
//
// Who may change what is set on the Team page (admins/{uid}.classes) and enforced by firestore.rules.
import type { Row, SubjectOrder } from "@/lib/admin/results-sync";

export const TERMS = ["Term 1", "Term 2", "Annual"];
export const CLASSES = ["Nursery", "LKG", "UKG", ...Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`)];

/** "marks" are out of 100 and count towards the total; "grading" subjects show a grade only. */
export type Subject = { name: string; key: string; section: "marks" | "grading" };
export type Sheet = { id: string; className: string; term: string; session: string; subjects: Subject[]; locked?: boolean; sentAt?: unknown; createdAt?: unknown };
export type Student = { id: string; roll?: string; name?: string; father?: string; updatedAt?: unknown; updatedBy?: string } & Record<string, unknown>;

/** What one teacher may do in one class. `subjects` holds subject keys, `names` the same subjects as typed. */
export type ClassAccess = { details: boolean; subjects: string[]; names: string[] };
export type Classes = Record<string, ClassAccess>;

/** Field name for a subject's marks, e.g. "Science (Theory)" -> "s_SCIENCE_THEORY". */
export function subjectKey(name: string) {
  return "s_" + name.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

/** One subject per line. "Drawing (grade)" makes a grade-only subject. */
export function parseSubjects(text: string): Subject[] {
  const out: Subject[] = [];
  for (const line of text.split(/\n|,/)) {
    const raw = line.trim();
    if (!raw) continue;
    const grading = /\((grade|grading)\)\s*$/i.test(raw);
    const name = raw.replace(/\((grade|grading)\)\s*$/i, "").trim().slice(0, 40);
    const key = subjectKey(name);
    if (key === "s_" || out.some((s) => s.key === key)) continue;
    out.push({ name, key, section: grading ? "grading" : "marks" });
  }
  return out;
}

/** A mark is a number from 0 to 100, AB (absent), or empty while not entered yet. Grades are short text. */
export function cleanMark(v: string, section: Subject["section"]): { value: string; error?: string } {
  const s = v.trim();
  if (!s) return { value: "" };
  if (section === "grading") return s.length <= 4 ? { value: s.toUpperCase() } : { value: s, error: "Use a short grade like A or B+." };
  if (/^ab$/i.test(s)) return { value: "AB" };
  const n = Number(s);
  if (isNaN(n) || n < 0 || n > 100) return { value: s, error: "Marks must be 0 to 100, or AB for absent." };
  return { value: String(Math.round(n * 100) / 100) };
}

export const sortStudents = (a: Student, b: Student) => {
  const ra = Number(a.roll), rb = Number(b.roll);
  if (!isNaN(ra) && !isNaN(rb) && ra !== rb) return ra - rb;
  return String(a.roll ?? "").localeCompare(String(b.roll ?? ""), "en", { numeric: true }) || String(a.name ?? "").localeCompare(String(b.name ?? ""));
};

/** How many marks are still empty, for the progress shown on each sheet. */
export function missingCount(sheet: Pick<Sheet, "subjects">, students: Student[], keys?: string[]) {
  const subs = sheet.subjects.filter((s) => !keys || keys.includes(s.key));
  return students.reduce((n, st) => n + subs.filter((s) => String(st[s.key] ?? "").trim() === "").length, 0);
}

/**
 * Builds the class sheet in the same shape as an uploaded Excel sheet, so Results can check and publish it.
 * Total and percentage count the marks subjects; rank is by total (equal totals share a rank).
 */
export function sheetToResult(sheet: Sheet, students: Student[]): { parsedData: Row[]; subjectOrder: SubjectOrder } {
  const marks = sheet.subjects.filter((s) => s.section === "marks");
  const rows = students.slice().sort(sortStudents).map((st) => {
    const row: Row = { "ROLL NUMBER": String(st.roll ?? "").trim(), NAME: String(st.name ?? "").trim(), "FATHER'S NAME": String(st.father ?? "").trim() };
    for (const s of sheet.subjects) {
      const v = String(st[s.key] ?? "").trim();
      row[s.name] = s.section === "marks" && v !== "" && !isNaN(Number(v)) ? Number(v) : v;
    }
    const total = marks.reduce((a, s) => a + (typeof row[s.name] === "number" ? (row[s.name] as number) : 0), 0);
    row.TOTAL = Math.round(total * 100) / 100;
    row["%"] = marks.length ? Math.round((total / (marks.length * 100)) * 10000) / 100 : "";
    return row;
  });
  const totals = rows.map((r) => Number(r.TOTAL));
  rows.forEach((r) => { r.RANK = marks.length ? 1 + totals.filter((t) => t > Number(r.TOTAL)).length : ""; });
  const subjectOrder: SubjectOrder = sheet.subjects.map((s, i) => ({ name: s.name, order: i + 1, section: s.section }));
  return { parsedData: rows, subjectOrder };
}
