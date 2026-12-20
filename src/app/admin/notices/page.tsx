"use client";
import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/admin/auth";
import { Btn, DeleteButton, Empty, Field, inputCls, Notice, PageTitle, Panel, useLoad } from "@/components/admin/ui";

// Same fields the current admin panel writes, so the old and new sites both read them.
type N = { id: string; title: string; desc?: string; tag: string; date?: string; fileUrl?: string; fileName?: string; isNew?: boolean };
const TAGS = [["general", "General"], ["important", "Important"], ["exam", "Exam"], ["holiday", "Holiday"], ["event", "Event"]] as const;
const today = () => new Date().toISOString().slice(0, 10);

export default function NoticesAdmin() {
  const { refresh } = useAuth();
  const [list, load] = useLoad<N[]>(async () => {
    const snap = await getDocs(query(collection(getDb(), "notices"), orderBy("createdAt", "desc")));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<N, "id">) }));
  }, []);
  const [editing, setEditing] = useState<N | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);


  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const fileUrl = String(f.get("fileUrl") ?? "").trim();
    if (fileUrl && !/^https:\/\//.test(fileUrl) && !fileUrl.startsWith("data:")) return setMsg({ kind: "error", text: "The attachment link must start with https://" });
    const data = {
      title: String(f.get("title")).trim(),
      desc: String(f.get("desc") ?? "").trim(),
      tag: String(f.get("tag")),
      date: String(f.get("date") || today()),
      fileUrl,
      fileName: String(f.get("fileName") ?? "").trim(),
      isNew: f.get("isNew") === "on",
    };
    if (data.title.length < 3) return setMsg({ kind: "error", text: "Write a title of at least 3 characters." });
    setBusy(true); setMsg(null);
    try {
      if (editing?.id) await updateDoc(doc(getDb(), "notices", editing.id), data);
      else await addDoc(collection(getDb(), "notices"), { ...data, createdAt: serverTimestamp() });
      await refresh("notices");
      setMsg({ kind: "ok", text: editing?.id ? "Notice updated." : "Notice published." });
      setEditing(null);
      (e.target as HTMLFormElement).reset();
      load();
    } catch {
      setMsg({ kind: "error", text: "Could not save. You may not have permission, or you are offline." });
    } finally { setBusy(false); }
  }

  const blank: N = { id: "", title: "", tag: "general", date: today(), isNew: true };
  const cur = editing ?? blank;

  return (
    <>
      <PageTitle title="Notices" intro="Notices appear on the homepage and the notice board. The newest three show on the homepage." />
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.1fr]">
        <Panel title={editing?.id ? "Edit notice" : "New notice"}>
          <form id="new" key={cur.id || "new"} onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" className="sm:col-span-2"><input name="title" defaultValue={cur.title} required maxLength={140} className={inputCls} /></Field>
            <Field label="Details" className="sm:col-span-2"><textarea name="desc" defaultValue={cur.desc} rows={3} maxLength={1000} className={inputCls} /></Field>
            <Field label="Type">
              <select name="tag" defaultValue={cur.tag} className={inputCls}>{TAGS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            </Field>
            <Field label="Date"><input name="date" type="date" defaultValue={cur.date} className={inputCls} /></Field>
            <Field label="Attachment link (optional)" hint="A https link, for example a Google Drive PDF." className="sm:col-span-2"><input name="fileUrl" type="url" defaultValue={cur.fileUrl} className={inputCls} /></Field>
            <Field label="Attachment name (optional)"><input name="fileName" defaultValue={cur.fileName} maxLength={80} className={inputCls} /></Field>
            <label className="flex items-center gap-2 self-end pb-2.5"><input type="checkbox" name="isNew" defaultChecked={cur.isNew ?? true} /> Mark as new</label>
            {msg && <div className="sm:col-span-2"><Notice kind={msg.kind}>{msg.text}</Notice></div>}
            <div className="flex gap-2 sm:col-span-2">
              <Btn type="submit" busy={busy}>{editing?.id ? "Save changes" : "Publish notice"}</Btn>
              {editing?.id && <Btn kind="line" type="button" onClick={() => setEditing(null)}>Cancel</Btn>}
            </div>
          </form>
        </Panel>
        <Panel title={`Published (${list?.length ?? "…"})`}>
          {list === null ? <p className="text-ink-2">Loading…</p> : list.length === 0 ? <Empty>No notices yet.</Empty> : (
            <ul className="divide-y divide-line">
              {list.map((n) => (
                <li key={n.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{n.title}</p>
                    <p className="text-[.9rem] text-ink-2">{n.date} · {TAGS.find((t) => t[0] === n.tag)?.[1] ?? n.tag}{n.fileUrl ? " · has attachment" : ""}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Btn kind="quiet" onClick={() => { setEditing(n); setMsg(null); document.getElementById("new")?.scrollIntoView({ behavior: "smooth" }); }}>Edit</Btn>
                    <DeleteButton onDelete={async () => { await deleteDoc(doc(getDb(), "notices", n.id)); await refresh("notices"); load(); }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
