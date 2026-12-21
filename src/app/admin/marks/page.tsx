"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/admin/auth";
import { CLASSES, TERMS, cleanMark, missingCount, parseSubjects, sheetToResult, sortStudents, type Sheet, type Student, type Subject } from "@/lib/admin/marks";
import { Btn, DeleteButton, Empty, Field, fmtDate, inputCls, Notice, PageTitle, Panel, useLoad } from "@/components/admin/ui";

// The school year starts in April: December 2026 is in 2026-27.
function currentSession() {
  const d = new Date();
  const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  return `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
}
const order = (a: Sheet, b: Sheet) => b.session.localeCompare(a.session) || CLASSES.indexOf(a.className) - CLASSES.indexOf(b.className) || TERMS.indexOf(a.term) - TERMS.indexOf(b.term);

export default function MarksEntry() {
  const { role, classes } = useAuth();
  const isAdmin = role === "admin";
  const myClasses = useMemo(() => Object.keys(classes), [classes]);
  const [sheets, reload] = useLoad<Sheet[] | "denied">(async () => {
    try {
      const col = collection(getDb(), "sheets");
      const snaps = isAdmin ? [await getDocs(col)] : await Promise.all(myClasses.map((c) => getDocs(query(col, where("className", "==", c)))));
      return snaps.flatMap((s) => s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Sheet, "id">) }))).sort(order);
    } catch {
      return "denied";
    }
  }, []);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = sheets && sheets !== "denied" ? sheets.find((s) => s.id === openId) : undefined;

  if (!isAdmin && !myClasses.length)
    return (<><PageTitle title="Marks entry" /><Empty>No classes have been given to you yet. Ask the school&apos;s admin to add them on the Team page.</Empty></>);
  if (sheets === "denied") return (<><PageTitle title="Marks entry" /><Notice kind="error">Marks sheets could not be loaded. Check your connection and refresh the page.</Notice></>);

  if (open) return <SheetEditor sheet={open} onBack={() => { setOpenId(null); reload(); }} onChanged={reload} />;

  return (
    <>
      <PageTitle
        title="Marks entry"
        intro={isAdmin
          ? "Open a sheet for each class and exam. Teachers fill in the parts you gave them on the Team page. When it is complete, lock it and send it to Results to check and publish."
          : "Choose a class sheet. You can fill in only the parts the admin gave you; everything else is shown for reference."}
      />
      {!isAdmin && (
        <Panel title="Your classes">
          <ul className="space-y-1 text-[.95rem]">
            {myClasses.sort((a, b) => CLASSES.indexOf(a) - CLASSES.indexOf(b)).map((c) => (
              <li key={c}><span className="font-semibold">{c}:</span> {[classes[c].details ? "roll no., name and father's name" : "", ...(classes[c].names ?? [])].filter(Boolean).join(", ")}</li>
            ))}
          </ul>
        </Panel>
      )}
      {isAdmin && <NewSheet sheets={sheets ?? []} onCreated={(id) => { reload(); setOpenId(id); }} />}
      <div className="mt-6">
        <Panel title="Marks sheets">
          {sheets === null ? <p className="text-ink-2">Loading…</p> : sheets.length === 0 ? <Empty>{isAdmin ? "No sheets yet. Open one above." : "The admin hasn't opened a sheet for your classes yet."}</Empty> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[.95rem]">
                <thead><tr className="border-b border-line text-ink-2"><th className="py-2 font-medium">Class</th><th className="font-medium">Exam</th><th className="font-medium">Session</th><th className="font-medium">Status</th><th /></tr></thead>
                <tbody>
                  {sheets.map((s) => (
                    <tr key={s.id} className="border-b border-line">
                      <td className="py-2 font-semibold">{s.className}</td><td>{s.term}</td><td>{s.session}</td>
                      <td className={s.locked ? "text-ink-2" : "text-[#166534]"}>{s.locked ? "Locked" : "Open for entry"}{s.sentAt ? ", sent to Results" : ""}</td>
                      <td className="text-right"><Btn kind="line" onClick={() => setOpenId(s.id)}>Open</Btn></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}

function NewSheet({ sheets, onCreated }: { sheets: Sheet[]; onCreated: (id: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [cls, setCls] = useState("Class 1");
  const [subjects, setSubjects] = useState("");
  const [copy, setCopy] = useState(true);
  const earlier = sheets.find((s) => s.className === cls);
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const term = String(f.get("term")), session = String(f.get("session")).trim().replace("–", "-");
    if (!/^\d{4}-\d{2}$/.test(session)) return setMsg("Write the session like 2026-27.");
    const subs = parseSubjects(subjects || earlier?.subjects.map((s) => s.name + (s.section === "grading" ? " (grade)" : "")).join("\n") || "");
    if (!subs.length) return setMsg("Write at least one subject.");
    if (sheets.some((s) => s.className === cls && s.term === term && s.session === session)) return setMsg(`${cls} ${term} ${session} is already open. Use the list below.`);
    setBusy(true); setMsg("");
    try {
      const db = getDb();
      const ref = await addDoc(collection(db, "sheets"), { className: cls, term, session, subjects: subs, locked: false, createdAt: serverTimestamp() });
      // Start with the same students as the class's last sheet, so the list is typed only once a year.
      if (copy && earlier) {
        const old = await getDocs(collection(db, "sheets", earlier.id, "students"));
        const batch = writeBatch(db);
        old.docs.forEach((d) => { const s = d.data(); batch.set(doc(collection(db, "sheets", ref.id, "students")), { roll: s.roll ?? "", name: s.name ?? "", father: s.father ?? "", createdAt: serverTimestamp(), updatedAt: serverTimestamp(), updatedBy: s.updatedBy ?? "" }); });
        await batch.commit();
      }
      setSubjects(""); onCreated(ref.id);
    } catch {
      setMsg("Could not open the sheet. Check your connection and try again.");
    } finally { setBusy(false); }
  }
  return (
    <Panel title="Open a marks sheet">
      <form onSubmit={create} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Class"><select value={cls} onChange={(e) => setCls(e.target.value)} className={inputCls}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Exam"><select name="term" className={inputCls}>{TERMS.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Session"><input name="session" required defaultValue={currentSession()} className={inputCls} /></Field>
        </div>
        <Field label="Subjects" hint={`One per line, in the order they should appear. Marks are out of 100. Add “(grade)” after a subject that gets a grade only, e.g. “Drawing (grade)”.${earlier ? " Leave empty to use the same subjects as the last sheet." : ""}`}>
          <textarea value={subjects} onChange={(e) => setSubjects(e.target.value)} rows={5} placeholder={earlier ? earlier.subjects.map((s) => s.name + (s.section === "grading" ? " (grade)" : "")).join("\n") : "English\nHindi\nMaths\nDrawing (grade)"} className={inputCls} />
        </Field>
        {earlier && <label className="flex items-center gap-2 text-[.95rem]"><input type="checkbox" checked={copy} onChange={(e) => setCopy(e.target.checked)} /> Start with the students from {earlier.className} {earlier.term} {earlier.session}</label>}
        {msg && <Notice kind="error">{msg}</Notice>}
        <Btn type="submit" busy={busy}>Open sheet</Btn>
      </form>
    </Panel>
  );
}

function SheetEditor({ sheet, onBack, onChanged }: { sheet: Sheet; onBack: () => void; onChanged: () => void }) {
  const { user, role, classes } = useAuth();
  const isAdmin = role === "admin";
  const access = classes[sheet.className];
  const locked = !!sheet.locked && !isAdmin;
  const canDetails = !locked && (isAdmin || !!access?.details);
  const canSubject = (s: Subject) => !locked && (isAdmin || !!access?.subjects.includes(s.key));
  const mine = isAdmin ? sheet.subjects.map((s) => s.key) : access?.subjects ?? [];

  const [students, setStudents] = useState<Student[] | null | "denied">(null);
  useEffect(() => onSnapshot(collection(getDb(), "sheets", sheet.id, "students"), (snap) => setStudents(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(sortStudents)), () => setStudents("denied")), [sheet.id]);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState("");

  async function save(st: Student, field: string, value: string) {
    await updateDoc(doc(getDb(), "sheets", sheet.id, "students", st.id), { [field]: value, updatedAt: serverTimestamp(), updatedBy: user?.uid ?? "" });
  }

  async function adminAction(kind: "lock" | "send" | "delete") {
    setBusy(kind); setMsg(null);
    try {
      const db = getDb();
      if (kind === "lock") {
        await updateDoc(doc(db, "sheets", sheet.id), { locked: !sheet.locked });
        onChanged();
      } else if (kind === "send") {
        if (!Array.isArray(students) || !students.length) throw new Error("There are no students in this sheet yet.");
        const { parsedData, subjectOrder } = sheetToResult(sheet, students);
        const data = { term: sheet.term, className: sheet.className, session: sheet.session, published: true, parsedData, subjectOrder, fileName: "Marks entry", studentCount: parsedData.length, uploadedAt: serverTimestamp() };
        const all = await getDocs(collection(db, "results"));
        const same = all.docs.find((d) => { const v = d.data(); return v.term === sheet.term && v.className === sheet.className && v.session === sheet.session; });
        if (same) await setDoc(same.ref, data); else await addDoc(collection(db, "results"), data);
        await updateDoc(doc(db, "sheets", sheet.id), { sentAt: serverTimestamp() });
        const empty = missingCount(sheet, students);
        setMsg({ kind: "ok", text: `Sent ${parsedData.length} students to Results${same ? ", replacing the earlier sheet for this class and exam" : ""}.${empty ? ` ${empty} marks are still empty and will show as blank.` : ""} Open Results and press “Check results”, then “Publish to website”.` });
        onChanged();
      } else {
        const studs = await getDocs(collection(db, "sheets", sheet.id, "students"));
        const batch = writeBatch(db);
        studs.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
        await deleteDoc(doc(db, "sheets", sheet.id));
        onBack();
      }
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message.startsWith("There are") ? (e as Error).message : "That didn't work. Check your connection and try again." });
    } finally { setBusy(""); }
  }

  const list = Array.isArray(students) ? students : [];
  const left = missingCount(sheet, list, mine);
  return (
    <>
      <div className="mb-4"><Btn kind="quiet" className="!px-0" onClick={onBack}>Back to all sheets</Btn></div>
      <PageTitle title={`${sheet.className}, ${sheet.term} ${sheet.session}`} intro={locked ? "The admin has locked this sheet, so it can't be changed. Ask the admin if something needs correcting." : "Each mark saves when you leave the box. Press Enter to move down to the next student. Write AB for absent."} />

      {isAdmin && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Btn kind="line" busy={busy === "lock"} onClick={() => adminAction("lock")}>{sheet.locked ? "Unlock for teachers" : "Lock sheet"}</Btn>
          <Btn busy={busy === "send"} onClick={() => adminAction("send")}>Send to Results</Btn>
          <DeleteButton label="Delete sheet" onDelete={() => adminAction("delete")} />
          {sheet.sentAt ? <span className="text-[.9rem] text-ink-2">Last sent {fmtDate(sheet.sentAt)}</span> : null}
        </div>
      )}
      {msg && <div className="mb-4"><Notice kind={msg.kind}>{msg.text}</Notice></div>}

      <Panel title={`${list.length} students`} actions={students && students !== "denied" && mine.length ? <span className={`text-[.92rem] ${left ? "text-action" : "text-[#166534]"}`}>{left ? `${left} of your marks still empty` : "All your marks are in"}</span> : undefined}>
        {students === "denied" ? <Notice kind="error">This sheet could not be loaded. Your access may have changed; sign out and in again.</Notice> : students === null ? <p className="text-ink-2">Loading…</p> : (
          <>
            {list.length === 0 && <Empty>{canDetails ? "No students yet. Add them below." : "The student list hasn't been filled in yet."}</Empty>}
            {list.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[.95rem]">
                  <thead>
                    <tr className="border-b border-line text-ink-2">
                      <th className="w-20 py-2 pr-2 font-medium">Roll no.</th>
                      <th className="min-w-40 pr-2 font-medium">Name</th>
                      <th className="min-w-40 pr-2 font-medium">Father&apos;s name</th>
                      {sheet.subjects.map((s) => <th key={s.key} className={`w-24 pr-2 font-medium ${canSubject(s) ? "text-brand" : ""}`}>{s.name}{s.section === "grading" ? " (grade)" : ""}</th>)}
                      {canDetails && <th />}
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((st, r) => (
                      <tr key={st.id} className="border-b border-line">
                        {(["roll", "name", "father"] as const).map((f, c) => (
                          <td key={f} className="py-1 pr-2"><Cell value={String(st[f] ?? "")} editable={canDetails} label={`${f === "roll" ? "Roll no." : f === "name" ? "Name" : "Father's name"}, row ${r + 1}`} pos={[r, c]} check={(v) => (f === "roll" && !v.trim() ? { value: v, error: "Roll no. is needed." } : { value: v.trim().slice(0, 80) })} onSave={(v) => save(st, f, v)} /></td>
                        ))}
                        {sheet.subjects.map((s, c) => (
                          <td key={s.key} className="py-1 pr-2"><Cell value={String(st[s.key] ?? "")} editable={canSubject(s)} narrow label={`${s.name}, ${st.name || `row ${r + 1}`}`} pos={[r, c + 3]} check={(v) => cleanMark(v, s.section)} onSave={(v) => save(st, s.key, v)} /></td>
                        ))}
                        {canDetails && <td className="text-right"><DeleteButton label="Remove" onDelete={() => deleteDoc(doc(getDb(), "sheets", sheet.id, "students", st.id))} /></td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {canDetails && <AddStudents sheetId={sheet.id} uid={user?.uid ?? ""} taken={list.map((s) => String(s.roll ?? ""))} />}
          </>
        )}
      </Panel>
    </>
  );
}

/** One box in the table. Shows the saved value, saves on leaving the box, and marks errors in red. */
function Cell({ value, editable, label, pos, narrow, check, onSave }: { value: string; editable: boolean; label: string; pos: [number, number]; narrow?: boolean; check: (v: string) => { value: string; error?: string }; onSave: (v: string) => Promise<void> }) {
  const [draft, setDraft] = useState(value);
  const [state, setState] = useState<"" | "saving" | "error">("");
  const [error, setError] = useState("");
  const focused = useRef(false);
  // Show changes made by someone else, unless this box is being typed in.
  useEffect(() => { if (!focused.current && state !== "error") setDraft(value); }, [value, state]);
  if (!editable) return <span className={narrow ? "tabular-nums" : ""}>{value || <span className="text-ink-2">–</span>}</span>;
  async function commit() {
    focused.current = false;
    const c = check(draft);
    if (c.error) { setState("error"); setError(c.error); return; }
    setError("");
    if (c.value === value) { setDraft(c.value); setState(""); return; }
    setDraft(c.value); setState("saving");
    try { await onSave(c.value); setState(""); } catch { setState("error"); setError("Not saved. Check your connection."); }
  }
  return (
    <input
      value={draft}
      aria-label={label}
      aria-invalid={state === "error" || undefined}
      title={error || undefined}
      data-cell={`${pos[0]}-${pos[1]}`}
      onFocus={() => { focused.current = true; }}
      onChange={(e) => { setDraft(e.target.value); if (state === "error") setState(""); }}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const next = document.querySelector<HTMLInputElement>(`[data-cell="${pos[0] + (e.shiftKey ? -1 : 1)}-${pos[1]}"]`);
          if (next) next.focus(); else e.currentTarget.blur();
        }
      }}
      inputMode={narrow ? "decimal" : undefined}
      className={`${inputCls} !py-1.5 ${narrow ? "!w-20 tabular-nums" : ""} ${state === "error" ? "!border-action bg-action/5" : state === "saving" ? "bg-paper" : ""}`}
    />
  );
}

/** Adds students one at a time or as a pasted list (roll no., name, father's name per line, as copied from Excel). */
function AddStudents({ sheetId, uid, taken }: { sheetId: string; uid: string; taken: string[] }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const rows = lines.map((l) => { const p = l.includes("\t") ? l.split("\t") : l.split(","); return { roll: (p[0] ?? "").trim(), name: (p[1] ?? "").trim().slice(0, 80), father: (p.slice(2).join(" ") ?? "").trim().slice(0, 80) }; });
    const bad = rows.findIndex((r) => !r.roll || !r.name);
    if (!rows.length) return setMsg({ kind: "error", text: "Write at least one student." });
    if (bad >= 0) return setMsg({ kind: "error", text: `Line ${bad + 1} needs a roll no. and a name.` });
    const dup = rows.find((r, i) => taken.includes(r.roll) || rows.findIndex((x) => x.roll === r.roll) !== i);
    if (dup) return setMsg({ kind: "error", text: `Roll no. ${dup.roll} is used twice.` });
    setBusy(true); setMsg(null);
    try {
      const db = getDb();
      const batch = writeBatch(db);
      rows.forEach((r) => batch.set(doc(collection(db, "sheets", sheetId, "students")), { ...r, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), updatedBy: uid }));
      await batch.commit();
      setText(""); setMsg({ kind: "ok", text: `Added ${rows.length} student${rows.length === 1 ? "" : "s"}.` });
    } catch {
      setMsg({ kind: "error", text: "Could not add. The sheet may be locked, or you are offline." });
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={add} className="mt-6 space-y-3 border-t border-line pt-5">
      <Field label="Add students" hint="One student per line: roll no., name, father's name. Separate with commas, or paste three columns straight from Excel.">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder={"1, Student name, Father's name\n2, Student name, Father's name"} className={inputCls} />
      </Field>
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      <Btn type="submit" busy={busy}>Add to sheet</Btn>
    </form>
  );
}
