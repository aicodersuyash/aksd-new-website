"use client";
import { useState } from "react";
import { collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { createAccount, getDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/admin/auth";
import { CLASSES, parseSubjects, type Classes, type Sheet } from "@/lib/admin/marks";
import { Btn, DeleteButton, Empty, Field, inputCls, Notice, PageTitle, Panel, useLoad } from "@/components/admin/ui";

type A = { id: string; role: "admin" | "editor" | "teacher"; email?: string; name?: string; classes?: Classes };
type Msg = { kind: "ok" | "error"; text: string } | null;

// One row of the class assignment form, as the admin types it.
type Draft = { className: string; details: boolean; subjects: string };
const toDraft = (c: Classes = {}): Draft[] => Object.entries(c).map(([className, a]) => ({ className, details: !!a.details, subjects: (a.names ?? []).join(", ") }));
function fromDraft(rows: Draft[]): Classes | string {
  const out: Classes = {};
  for (const r of rows) {
    if (out[r.className]) return `${r.className} is listed twice. Put everything for one class in one row.`;
    const subs = parseSubjects(r.subjects);
    if (!r.details && !subs.length) return `${r.className}: tick “Roll no., name and father's name” or write at least one subject.`;
    out[r.className] = { details: r.details, subjects: subs.map((s) => s.key), names: subs.map((s) => s.name) };
  }
  return out;
}

export default function TeamAdmin() {
  const { user } = useAuth();
  const [list, reload] = useLoad<A[] | "denied">(async () => {
    try {
      const snap = await getDocs(collection(getDb(), "admins"));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<A, "id">) }));
    } catch {
      return "denied";
    }
  }, []);
  // Subjects already used in marks sheets, offered as hints when assigning.
  const [sheets] = useLoad<Sheet[]>(async () => (await getDocs(collection(getDb(), "sheets"))).docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Sheet, "id">) })), []);
  const hint = (cls: string) => [...new Set((sheets ?? []).filter((s) => s.className === cls).flatMap((s) => s.subjects.map((x) => x.name)))].join(", ");

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [tBusy, setTBusy] = useState(false);
  const [tMsg, setTMsg] = useState<Msg>(null);
  const [tRows, setTRows] = useState<Draft[]>([{ className: "Class 1", details: true, subjects: "" }]);
  const [existing, setExisting] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  async function addStaff(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const uid = String(f.get("uid")).trim();
    if (!/^[A-Za-z0-9]{20,40}$/.test(uid)) return setMsg({ kind: "error", text: "That doesn't look like a user ID. Ask the person to sign in once and copy the ID shown on their screen." });
    setBusy(true); setMsg(null);
    try {
      await setDoc(doc(getDb(), "admins", uid), { role: String(f.get("role")), name: String(f.get("name") ?? "").trim().slice(0, 80), email: String(f.get("email") ?? "").trim().slice(0, 120), addedAt: serverTimestamp(), addedBy: user?.uid ?? "" });
      setMsg({ kind: "ok", text: "Access given. They can sign in now." });
      form.reset(); reload();
    } catch {
      setMsg({ kind: "error", text: "Could not save. Check your connection and try again." });
    } finally { setBusy(false); }
  }

  async function addTeacher(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name") ?? "").trim().slice(0, 80);
    const email = String(f.get("email") ?? "").trim().slice(0, 120);
    const classes = fromDraft(tRows);
    if (typeof classes === "string") return setTMsg({ kind: "error", text: classes });
    if (!Object.keys(classes).length) return setTMsg({ kind: "error", text: "Add at least one class." });
    setTBusy(true); setTMsg(null);
    try {
      let uid: string;
      if (existing) {
        uid = String(f.get("uid") ?? "").trim();
        if (!/^[A-Za-z0-9]{20,40}$/.test(uid)) { setTBusy(false); return setTMsg({ kind: "error", text: "That doesn't look like a user ID." }); }
      } else {
        const pw = String(f.get("password") ?? "");
        if (pw.length < 8) { setTBusy(false); return setTMsg({ kind: "error", text: "Use a password of at least 8 characters." }); }
        try {
          uid = await createAccount(email, pw);
        } catch (err) {
          const code = (err as { code?: string }).code ?? "";
          setTBusy(false);
          return setTMsg({ kind: "error", text: code.includes("email-already-in-use") ? "This email already has an account. Tick “They already have an account” and paste their user ID instead." : code.includes("invalid-email") ? "That email address isn't valid." : code.includes("weak-password") ? "That password is too weak. Use at least 8 characters." : "The account could not be created. Check your connection and try again." });
        }
      }
      await setDoc(doc(getDb(), "admins", uid), { role: "teacher", name, email, classes, addedAt: serverTimestamp(), addedBy: user?.uid ?? "" });
      setTMsg({ kind: "ok", text: existing ? `${name || "The teacher"} can sign in now.` : `Account created. Give ${name || "the teacher"} the email and password; they sign in at this dashboard and see only Marks entry.` });
      form.reset(); setTRows([{ className: "Class 1", details: true, subjects: "" }]); reload();
    } catch {
      setTMsg({ kind: "error", text: "Could not save the teacher's classes. Check your connection and try again." });
    } finally { setTBusy(false); }
  }

  return (
    <>
      <PageTitle title="Team" intro="Admins can do everything. Editors post notices, photos and downloads and answer enquiries. Teachers can only enter marks for the classes and subjects you give them." />
      <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_1fr]">
        <div className="space-y-6">
          <Panel title="Add a teacher">
            <form onSubmit={addTeacher} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name"><input name="name" required className={inputCls} /></Field>
                <Field label="Email"><input name="email" type="email" required autoComplete="off" className={inputCls} /></Field>
                {existing ? (
                  <Field label="Their user ID" hint="Shown on their screen after they sign in." className="sm:col-span-2"><input name="uid" required className={inputCls} /></Field>
                ) : (
                  <Field label="Password for them" hint="At least 8 characters. Share it with the teacher privately." className="sm:col-span-2"><input name="password" type="text" required minLength={8} autoComplete="new-password" className={inputCls} /></Field>
                )}
              </div>
              <label className="flex items-center gap-2 text-[.95rem]"><input type="checkbox" checked={existing} onChange={(e) => setExisting(e.target.checked)} /> They already have an account</label>
              <ClassRows rows={tRows} setRows={setTRows} hint={hint} />
              {tMsg && <Notice kind={tMsg.kind}>{tMsg.text}</Notice>}
              <Btn type="submit" busy={tBusy}>{existing ? "Give teacher access" : "Create teacher account"}</Btn>
            </form>
          </Panel>

          <Panel title="Give an admin or editor access">
            <ol className="mb-4 list-decimal space-y-1 pl-5 text-[.95rem] text-ink-2">
              <li>Ask them to open this dashboard and sign in with their email.</li>
              <li>They will see “No access yet” and an ID. Ask them to send you that ID.</li>
              <li>Paste it below and choose their role.</li>
            </ol>
            <form onSubmit={addStaff} className="grid gap-4 sm:grid-cols-2">
              <Field label="User ID" className="sm:col-span-2"><input name="uid" required className={inputCls} /></Field>
              <Field label="Name"><input name="name" className={inputCls} /></Field>
              <Field label="Email (for your reference)"><input name="email" type="email" className={inputCls} /></Field>
              <Field label="Role">
                <select name="role" defaultValue="editor" className={inputCls}><option value="editor">Editor</option><option value="admin">Admin</option></select>
              </Field>
              {msg && <div className="sm:col-span-2"><Notice kind={msg.kind}>{msg.text}</Notice></div>}
              <div className="sm:col-span-2"><Btn type="submit" busy={busy}>Give access</Btn></div>
            </form>
          </Panel>
        </div>

        <Panel title="People with access">
          <p className="mb-3 text-[.92rem] text-ink-2">The school&apos;s original admin account always has full access and isn&apos;t listed here.</p>
          {list === "denied" ? <Notice kind="error">The team list could not be loaded. Only an admin can open it.</Notice> : list === null ? <p className="text-ink-2">Loading…</p> : list.length === 0 ? <Empty>Nobody else has access yet.</Empty> : (
            <ul className="divide-y divide-line">
              {list.slice().sort((a, b) => a.role.localeCompare(b.role) || String(a.name).localeCompare(String(b.name))).map((a) => (
                <li key={a.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{a.name || a.email || "Unnamed"} <span className="ml-1 rounded-sm bg-paper px-2 py-0.5 text-[.8rem] font-medium capitalize text-ink-2">{a.role}</span></p>
                      <p className="truncate text-[.85rem] text-ink-2">{a.email ? `${a.email}, ` : ""}ID {a.id}</p>
                    </div>
                    <div className="flex gap-1">
                      {a.role === "teacher" && editing !== a.id && <Btn kind="quiet" onClick={() => setEditing(a.id)}>Edit classes</Btn>}
                      {a.id !== user?.uid && <DeleteButton label="Remove" onDelete={async () => { await deleteDoc(doc(getDb(), "admins", a.id)); reload(); }} />}
                    </div>
                  </div>
                  {a.role === "teacher" && editing !== a.id && (
                    <ul className="mt-2 space-y-0.5 text-[.9rem] text-ink-2">
                      {Object.entries(a.classes ?? {}).sort(([x], [y]) => CLASSES.indexOf(x) - CLASSES.indexOf(y)).map(([cls, c]) => (
                        <li key={cls}><span className="font-medium text-ink">{cls}:</span> {[c.details ? "roll no., name, father's name" : "", ...(c.names ?? [])].filter(Boolean).join(", ")}</li>
                      ))}
                      {!Object.keys(a.classes ?? {}).length && <li>No classes yet.</li>}
                    </ul>
                  )}
                  {editing === a.id && <EditClasses person={a} hint={hint} onDone={() => { setEditing(null); reload(); }} />}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

function EditClasses({ person, hint, onDone }: { person: A; hint: (cls: string) => string; onDone: () => void }) {
  const [rows, setRows] = useState<Draft[]>(() => { const d = toDraft(person.classes); return d.length ? d : [{ className: "Class 1", details: false, subjects: "" }]; });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function save() {
    const classes = fromDraft(rows);
    if (typeof classes === "string") return setErr(classes);
    setBusy(true); setErr("");
    try { await updateDoc(doc(getDb(), "admins", person.id), { classes }); onDone(); }
    catch { setErr("Could not save. Check your connection and try again."); }
    finally { setBusy(false); }
  }
  return (
    <div className="mt-3 space-y-3 rounded-sm border border-line bg-paper p-3">
      <ClassRows rows={rows} setRows={setRows} hint={hint} />
      {err && <Notice kind="error">{err}</Notice>}
      <div className="flex gap-2"><Btn busy={busy} onClick={save}>Save classes</Btn><Btn kind="quiet" onClick={onDone}>Cancel</Btn></div>
    </div>
  );
}

/** The classes a teacher works on: per class, whether they keep the student list, and which subjects they mark. */
function ClassRows({ rows, setRows, hint }: { rows: Draft[]; setRows: (f: (r: Draft[]) => Draft[]) => void; hint: (cls: string) => string }) {
  const set = (i: number, p: Partial<Draft>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 font-medium">Classes and subjects</legend>
      {rows.map((r, i) => (
        <div key={i} className="grid gap-3 rounded-sm border border-line bg-white p-3 sm:grid-cols-[9rem_1fr]">
          <Field label="Class"><select value={r.className} onChange={(e) => set(i, { className: e.target.value })} className={inputCls}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Subjects they enter marks for" hint={hint(r.className) ? `Used in this class: ${hint(r.className)}` : "Separate with commas, spelt as in the marks sheet."}>
            <input value={r.subjects} onChange={(e) => set(i, { subjects: e.target.value })} placeholder="e.g. Maths, Science" className={inputCls} />
          </Field>
          <label className="flex items-center gap-2 text-[.95rem] sm:col-span-2"><input type="checkbox" checked={r.details} onChange={(e) => set(i, { details: e.target.checked })} /> Roll no., name and father&apos;s name (adds and edits the student list)</label>
          {rows.length > 1 && <div className="sm:col-span-2"><Btn type="button" kind="quiet" className="!px-0 !text-action" onClick={() => setRows((x) => x.filter((_, j) => j !== i))}>Remove this class</Btn></div>}
        </div>
      ))}
      <Btn type="button" kind="line" onClick={() => setRows((x) => [...x, { className: CLASSES.find((c) => !x.some((y) => y.className === c)) ?? "Class 1", details: false, subjects: "" }])}>Add another class</Btn>
    </fieldset>
  );
}
