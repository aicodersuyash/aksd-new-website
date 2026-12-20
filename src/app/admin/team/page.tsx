"use client";
import { useState } from "react";
import { collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/admin/auth";
import { Btn, DeleteButton, Empty, Field, inputCls, Notice, PageTitle, Panel, useLoad } from "@/components/admin/ui";

type A = { id: string; role: "admin" | "editor"; email?: string; name?: string };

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
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function add(e: React.FormEvent<HTMLFormElement>) {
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
      setMsg({ kind: "error", text: "Could not save. The phase 6 Firebase rules may not be published yet." });
    } finally { setBusy(false); }
  }

  return (
    <>
      <PageTitle title="Team" intro="Admins can do everything. Editors can post notices, photos and downloads and answer enquiries, but cannot touch results or this page." />
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.1fr]">
        <Panel title="Give someone access">
          <ol className="mb-4 list-decimal space-y-1 pl-5 text-[.95rem] text-ink-2">
            <li>Ask them to open this dashboard and sign in with their email or Google account.</li>
            <li>They will see “No access yet” and an ID. Ask them to send you that ID.</li>
            <li>Paste it below and choose their role.</li>
          </ol>
          <form onSubmit={add} className="grid gap-4 sm:grid-cols-2">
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
        <Panel title="People with access">
          <p className="mb-3 text-[.92rem] text-ink-2">The school&apos;s original admin account always has full access and isn&apos;t listed here.</p>
          {list === "denied" ? <Notice kind="error">The team list could not be loaded. The phase 6 Firebase rules may not be published yet.</Notice> : list === null ? <p className="text-ink-2">Loading…</p> : list.length === 0 ? <Empty>Nobody else has access yet.</Empty> : (
            <ul className="divide-y divide-line">
              {list.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{a.name || a.email || "Unnamed"} <span className="ml-1 rounded-sm bg-paper px-2 py-0.5 text-[.8rem] font-medium capitalize text-ink-2">{a.role}</span></p>
                    <p className="truncate text-[.85rem] text-ink-2">{a.email ? `${a.email} · ` : ""}{a.id}</p>
                  </div>
                  {a.id !== user?.uid && <DeleteButton label="Remove" onDelete={async () => { await deleteDoc(doc(getDb(), "admins", a.id)); reload(); }} />}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
