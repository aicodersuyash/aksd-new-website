"use client";
import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/admin/auth";
import { Btn, DeleteButton, Empty, Field, inputCls, Notice, PageTitle, Panel, useLoad } from "@/components/admin/ui";

type D = { id: string; title: string; category: string; fileUrl: string; fileName?: string; sizeKb?: number; publishedAt?: string; hidden?: boolean };
const CATS = ["Forms", "Calendar", "Book lists", "Circulars", "Syllabus", "Other"];

export default function DownloadsAdmin() {
  const { refresh } = useAuth();
  const [list, reload] = useLoad<D[]>(async () => {
    const snap = await getDocs(collection(getDb(), "downloads"));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<D, "id">) })).sort((a, b) => String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? "")));
  }, []);
  const [editing, setEditing] = useState<D | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const data = {
      title: String(f.get("title")).trim(),
      category: String(f.get("category")),
      fileUrl: String(f.get("fileUrl")).trim(),
      fileName: String(f.get("fileName") ?? "").trim(),
      publishedAt: String(f.get("publishedAt") || new Date().toISOString().slice(0, 10)),
    };
    if (data.title.length < 3) return setMsg({ kind: "error", text: "Write a title of at least 3 characters." });
    if (!/^https:\/\//.test(data.fileUrl)) return setMsg({ kind: "error", text: "The file link must start with https://" });
    setBusy(true); setMsg(null);
    try {
      if (editing) await updateDoc(doc(getDb(), "downloads", editing.id), data);
      else await addDoc(collection(getDb(), "downloads"), data);
      await refresh("downloads");
      setMsg({ kind: "ok", text: editing ? "File updated." : "File added to the Downloads page." });
      setEditing(null); form.reset(); reload();
    } catch {
      setMsg({ kind: "error", text: "Could not save. The new Firebase rules may not be published yet." });
    } finally { setBusy(false); }
  }

  const cur = editing ?? ({ id: "", title: "", category: "Forms", fileUrl: "" } as D);
  return (
    <>
      <PageTitle title="Downloads" intro="Add forms, the school calendar, book lists and circulars. Upload the file to Google Drive (shared as “Anyone with the link”) and paste the link here." />
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.1fr]">
        <Panel title={editing ? "Edit file" : "Add a file"}>
          <form key={cur.id || "new"} onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" className="sm:col-span-2"><input name="title" defaultValue={cur.title} required maxLength={120} className={inputCls} /></Field>
            <Field label="Category"><select name="category" defaultValue={cur.category} className={inputCls}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Date"><input name="publishedAt" type="date" defaultValue={cur.publishedAt} className={inputCls} /></Field>
            <Field label="File link" className="sm:col-span-2"><input name="fileUrl" type="url" required defaultValue={cur.fileUrl} placeholder="https://drive.google.com/…" className={inputCls} /></Field>
            <Field label="File name shown (optional)" className="sm:col-span-2"><input name="fileName" defaultValue={cur.fileName} maxLength={80} placeholder="e.g. Admission form (PDF)" className={inputCls} /></Field>
            {msg && <div className="sm:col-span-2"><Notice kind={msg.kind}>{msg.text}</Notice></div>}
            <div className="flex gap-2 sm:col-span-2">
              <Btn type="submit" busy={busy}>{editing ? "Save changes" : "Add file"}</Btn>
              {editing && <Btn kind="line" type="button" onClick={() => setEditing(null)}>Cancel</Btn>}
            </div>
          </form>
        </Panel>
        <Panel title={`Files (${list?.length ?? "…"})`}>
          {list === null ? <p className="text-ink-2">Loading…</p> : list.length === 0 ? <Empty>No files yet.</Empty> : (
            <ul className="divide-y divide-line">
              {list.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <a href={d.fileUrl} target="_blank" rel="noopener" className="font-semibold hover:text-action">{d.title}</a>
                    <p className="text-[.9rem] text-ink-2">{d.category}{d.publishedAt ? ` · ${d.publishedAt}` : ""}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Btn kind="quiet" onClick={() => { setEditing(d); setMsg(null); }}>Edit</Btn>
                    <DeleteButton onDelete={async () => { await deleteDoc(doc(getDb(), "downloads", d.id)); await refresh("downloads"); reload(); }} />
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
