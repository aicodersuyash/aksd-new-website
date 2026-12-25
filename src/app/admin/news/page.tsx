"use client";
import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { Eye, EyeOff } from "lucide-react";
import { getDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/admin/auth";
import { photoToDataUrl } from "@/lib/admin/image";
import { Btn, DeleteButton, Empty, Field, inputCls, Notice, PageTitle, Panel, useLoad } from "@/components/admin/ui";

// News stories for the public News page (Firestore `news` collection).
// "press" = a story a newspaper printed about the school (upload the clipping).
// "school" = a story the school writes itself.
type Kind = "press" | "school";
type N = { id: string; kind: Kind; title: string; date?: string; source?: string; summary?: string; body?: string; link?: string; hidden?: boolean; hasImage?: boolean };
const today = () => new Date().toISOString().slice(0, 10);

export default function NewsAdmin() {
  const { refresh } = useAuth();
  const [list, load] = useLoad<N[]>(async () => {
    const snap = await getDocs(query(collection(getDb(), "news"), orderBy("date", "desc")));
    // The photo is left out of the list so the page stays light.
    return snap.docs.map((d) => {
      const { src, ...rest } = d.data() as Omit<N, "id"> & { src?: string };
      void src;
      return { id: d.id, ...rest };
    });
  }, []);
  const [editing, setEditing] = useState<N | null>(null);
  const [kind, setKind] = useState<Kind>("press");
  const [preview, setPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function startEdit(n: N) {
    setEditing(n); setKind(n.kind); setMsg(null); setRemovePhoto(false); setPreview(null);
    document.getElementById("news-form")?.scrollIntoView({ behavior: "smooth" });
    if (n.hasImage) {
      const d = await getDoc(doc(getDb(), "news", n.id));
      const src = d.data()?.src;
      if (typeof src === "string") setPreview(src);
    }
  }
  function cancel() { setEditing(null); setKind("press"); setPreview(null); setRemovePhoto(false); }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const link = s("link");
    const file = f.get("photo") as File | null;
    const data: Record<string, unknown> = {
      kind,
      title: s("title"),
      date: s("date") || today(),
      source: kind === "press" ? s("source") : "",
      summary: s("summary"),
      body: kind === "school" ? s("body") : "",
      link,
    };
    if (String(data.title).length < 3) return setMsg({ kind: "error", text: "Write a headline of at least 3 characters." });
    if (kind === "press" && !data.source) return setMsg({ kind: "error", text: "Write the newspaper's name, for example Prabhat Khabar." });
    if (link && !link.startsWith("https://")) return setMsg({ kind: "error", text: "The link must start with https://" });
    const hasNewFile = !!file && file.size > 0;
    if (kind === "press" && !hasNewFile && !(editing?.hasImage && !removePhoto)) return setMsg({ kind: "error", text: "Add a photo or scan of the newspaper clipping." });
    setBusy(true); setMsg(null);
    try {
      if (hasNewFile) {
        data.src = await photoToDataUrl(file!);
        data.hasImage = true;
        data.imageV = Date.now();
      } else if (removePhoto) {
        data.src = "";
        data.hasImage = false;
      }
      if (editing?.id) await updateDoc(doc(getDb(), "news", editing.id), data);
      else await addDoc(collection(getDb(), "news"), { hasImage: false, hidden: false, ...data, createdAt: serverTimestamp() });
      await refresh("news");
      setMsg({ kind: "ok", text: editing?.id ? "Story updated." : "Story published on the News page." });
      cancel();
      form.reset();
      load();
    } catch (err) {
      const text = err instanceof Error && err.message === "not-image" ? "That file is not a photo. Choose a JPG or PNG." :
        err instanceof Error && err.message === "too-large" ? "That photo is too large even after resizing. Try a smaller scan." :
        "Could not save. You may not have permission, or you are offline.";
      setMsg({ kind: "error", text });
    } finally { setBusy(false); }
  }

  async function toggleHidden(n: N) {
    await updateDoc(doc(getDb(), "news", n.id), { hidden: !n.hidden });
    await refresh("news");
    load();
  }

  const cur: N = editing ?? { id: "", kind, title: "", date: today() };

  return (
    <>
      <PageTitle title="News" intro="Stories appear on the public News page. Add newspaper clippings about the school, or write the school's own news." />
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.1fr]">
        <Panel title={editing?.id ? "Edit story" : "Add a story"}>
          <form id="news-form" key={cur.id || "new"} onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <fieldset className="sm:col-span-2">
              <legend className="mb-1.5 font-semibold">Kind of story</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {([["press", "Printed in a newspaper"], ["school", "School's own news"]] as const).map(([v, l]) => (
                  <label key={v} className={`cursor-pointer rounded-sm border px-3.5 py-2 ${kind === v ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>
                    <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} className="sr-only" /> {l}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Headline" className="sm:col-span-2"><input name="title" defaultValue={cur.title} required maxLength={160} className={inputCls} /></Field>
            {kind === "press" && (
              <Field label="Newspaper" hint="For example Prabhat Khabar, Dainik Jagran."><input name="source" defaultValue={cur.source} maxLength={80} className={inputCls} /></Field>
            )}
            <Field label={kind === "press" ? "Date printed" : "Date"}><input name="date" type="date" defaultValue={cur.date} className={inputCls} /></Field>
            <Field label={kind === "press" ? "What the story says (optional)" : "Short summary"} hint="One or two lines shown on the News page." className="sm:col-span-2">
              <textarea name="summary" defaultValue={cur.summary} rows={2} maxLength={400} className={inputCls} />
            </Field>
            {kind === "school" && (
              <Field label="Full story" hint="Leave a blank line between paragraphs." className="sm:col-span-2">
                <textarea name="body" defaultValue={cur.body} rows={8} maxLength={8000} className={inputCls} />
              </Field>
            )}
            <Field label={kind === "press" ? "Photo or scan of the clipping" : "Photo (optional)"} hint="Resized on your device before upload." className="sm:col-span-2">
              <input name="photo" type="file" accept="image/*" className={`${inputCls} file:mr-3 file:rounded-sm file:border-0 file:bg-paper file:px-3 file:py-1`} />
            </Field>
            {preview && !removePhoto && (
              <div className="flex items-end gap-3 sm:col-span-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Current photo" className="max-h-40 rounded-sm border border-line" />
                <Btn kind="quiet" type="button" onClick={() => setRemovePhoto(true)}>Remove photo</Btn>
              </div>
            )}
            <Field label="Online link (optional)" hint="A https link to the e-paper or website, if there is one." className="sm:col-span-2">
              <input name="link" type="url" defaultValue={cur.link} className={inputCls} />
            </Field>
            {msg && <div className="sm:col-span-2"><Notice kind={msg.kind}>{msg.text}</Notice></div>}
            <div className="flex gap-2 sm:col-span-2">
              <Btn type="submit" busy={busy}>{editing?.id ? "Save changes" : "Publish story"}</Btn>
              {editing?.id && <Btn kind="line" type="button" onClick={cancel}>Cancel</Btn>}
            </div>
          </form>
        </Panel>
        <Panel title={`Stories (${list?.length ?? "…"})`}>
          {list === null ? <p className="text-ink-2">Loading…</p> : list.length === 0 ? <Empty>No stories yet.</Empty> : (
            <ul className="divide-y divide-line">
              {list.map((n) => (
                <li key={n.id} className={`flex flex-wrap items-start justify-between gap-3 py-3 ${n.hidden ? "opacity-60" : ""}`}>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{n.title}</p>
                    <p className="text-[.9rem] text-ink-2">
                      {n.date} · {n.kind === "press" ? n.source || "Newspaper" : "School news"}{n.hasImage ? " · photo" : ""}{n.hidden ? " · hidden" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Btn kind="quiet" onClick={() => toggleHidden(n)} aria-label={n.hidden ? `Show ${n.title}` : `Hide ${n.title}`}>
                      {n.hidden ? <><Eye aria-hidden size={16} /> Show</> : <><EyeOff aria-hidden size={16} /> Hide</>}
                    </Btn>
                    <Btn kind="quiet" onClick={() => startEdit(n)}>Edit</Btn>
                    <DeleteButton onDelete={async () => { await deleteDoc(doc(getDb(), "news", n.id)); await refresh("news"); load(); }} />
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
