"use client";
import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { EyeOff, Eye } from "lucide-react";
import { getDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/admin/auth";
import { photoToDataUrl } from "@/lib/admin/image";
import { Btn, DeleteButton, Empty, Field, fmtDate, inputCls, Notice, PageTitle, Panel, useLoad } from "@/components/admin/ui";

type P = { id: string; name?: string; src?: string; url?: string; album?: string; alt?: string; hidden?: boolean; uploadedAt?: unknown };
const ALBUMS = ["Latest", "Events", "Campus", "Sports and yoga", "Celebrations", "Classrooms"];

export default function GalleryAdmin() {
  const { refresh } = useAuth();
  const [photos, reload] = useLoad<P[]>(async () => {
    const snap = await getDocs(query(collection(getDb(), "gallery"), orderBy("uploadedAt", "desc")));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<P, "id">) }));
  }, []);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const files = (f.getAll("files") as File[]).filter((x) => x.size > 0);
    const album = String(f.get("album") || "Latest");
    const caption = String(f.get("alt") ?? "").trim();
    if (!files.length) return setMsg({ kind: "error", text: "Choose at least one photo." });
    setBusy(true); setMsg(null);
    let done = 0;
    const failed: string[] = [];
    for (const file of files) {
      setProgress(`Uploading ${done + 1} of ${files.length}…`);
      try {
        const src = await photoToDataUrl(file);
        await addDoc(collection(getDb(), "gallery"), { name: file.name.replace(/\.[^.]+$/, "").slice(0, 80), src, album, alt: caption.slice(0, 160), uploadedAt: serverTimestamp() });
        done++;
      } catch {
        failed.push(file.name);
      }
    }
    setProgress(""); setBusy(false);
    await refresh("gallery");
    form.reset();
    reload();
    setMsg(failed.length ? { kind: "error", text: `${done} uploaded. Could not upload: ${failed.join(", ")}.` } : { kind: "ok", text: `${done} photo${done === 1 ? "" : "s"} added to the gallery.` });
  }

  async function update(p: P, data: Partial<P>) {
    await updateDoc(doc(getDb(), "gallery", p.id), data);
    await refresh("gallery");
    reload();
  }

  return (
    <>
      <PageTitle title="Gallery" intro="Photos are resized on your device before upload, so even large phone photos upload quickly." />
      <Panel title="Upload photos">
        <form onSubmit={upload} className="grid gap-4 md:grid-cols-[1.4fr_1fr_1.4fr_auto] md:items-end">
          <Field label="Photos"><input name="files" type="file" accept="image/*" multiple required className={`${inputCls} file:mr-3 file:rounded-sm file:border-0 file:bg-paper file:px-3 file:py-1`} /></Field>
          <Field label="Album">
            <select name="album" className={inputCls}>{ALBUMS.map((a) => <option key={a}>{a}</option>)}</select>
          </Field>
          <Field label="Caption (optional)" hint="Describe the photo, e.g. “Republic Day parade, 2027”."><input name="alt" maxLength={160} className={inputCls} /></Field>
          <Btn type="submit" busy={busy}>Upload</Btn>
        </form>
        {(progress || msg) && <div className="mt-4">{progress ? <Notice>{progress}</Notice> : msg && <Notice kind={msg.kind}>{msg.text}</Notice>}</div>}
      </Panel>

      <div className="mt-6">
        <Panel title={`Photos (${photos?.length ?? "…"})`}>
          {photos === null ? <p className="text-ink-2">Loading…</p> : photos.length === 0 ? <Empty>No photos yet.</Empty> : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((p) => (
                <li key={p.id} className={`overflow-hidden rounded-sm border border-line ${p.hidden ? "opacity-60" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- stored as a data URL */}
                  <img src={p.url || p.src} alt={p.alt || p.name || ""} className="aspect-[4/3] w-full bg-paper object-cover" loading="lazy" />
                  <div className="space-y-2 p-3">
                    <input aria-label="Caption" defaultValue={p.alt ?? ""} placeholder={p.name} maxLength={160} onBlur={(e) => e.target.value !== (p.alt ?? "") && update(p, { alt: e.target.value.trim() })} className={inputCls} />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select aria-label="Album" defaultValue={p.album ?? "Latest"} onChange={(e) => update(p, { album: e.target.value })} className={`${inputCls} !w-auto !py-1.5`}>
                        {[...new Set([p.album ?? "Latest", ...ALBUMS])].map((a) => <option key={a}>{a}</option>)}
                      </select>
                      <span className="text-[.8rem] text-ink-2">{fmtDate(p.uploadedAt)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <Btn kind="quiet" onClick={() => update(p, { hidden: !p.hidden })}>{p.hidden ? <><Eye size={16} /> Show</> : <><EyeOff size={16} /> Hide</>}</Btn>
                      <DeleteButton onDelete={async () => { await deleteDoc(doc(getDb(), "gallery", p.id)); await refresh("gallery"); reload(); }} />
                    </div>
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
