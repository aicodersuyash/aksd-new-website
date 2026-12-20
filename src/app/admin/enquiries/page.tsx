"use client";
import { useState } from "react";
import { collection, deleteDoc, doc, getDocs, limit, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { Phone } from "lucide-react";
import { getDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/admin/auth";
import { Btn, DeleteButton, Empty, fmtDate, inputCls, Notice, PageTitle, Panel, useLoad } from "@/components/admin/ui";

type E = { id: string; kind: "admission" | "contact"; parentName: string; phone: string; studentName?: string; classApplying?: string; admissionType?: string; message?: string; status: "new" | "contacted" | "closed"; note?: string; createdAt?: unknown };
const STATUS = [["new", "New"], ["contacted", "Contacted"], ["closed", "Closed"]] as const;

export default function EnquiriesAdmin() {
  const { role } = useAuth();
  const [filter, setFilter] = useState<"all" | E["status"]>("new");
  const [list, reload] = useLoad<E[] | "denied">(async () => {
    try {
      const snap = await getDocs(query(collection(getDb(), "enquiries"), orderBy("createdAt", "desc"), limit(500)));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<E, "id">) }));
    } catch {
      return "denied";
    }
  }, []);

  async function setStatus(e: E, status: E["status"], note?: string) {
    await updateDoc(doc(getDb(), "enquiries", e.id), { status, ...(note !== undefined ? { note } : {}), updatedAt: serverTimestamp() });
    reload();
  }

  // The CSV is built on this device; the personal data never leaves it.
  function exportCsv(rows: E[]) {
    const cols = ["createdAt", "kind", "parentName", "phone", "studentName", "classApplying", "admissionType", "message", "status", "note"] as const;
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""').replace(/^[=+\-@]/, "'$&")}"`;
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(c === "createdAt" ? fmtDate(r.createdAt) : r[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
    a.download = `aksd-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (list === "denied") return (<><PageTitle title="Enquiries" /><Notice kind="error">Enquiries could not be loaded. The phase 6 Firebase rules may not be published yet.</Notice></>);
  const shown = list?.filter((e) => filter === "all" || e.status === filter) ?? null;

  return (
    <>
      <PageTitle title="Enquiries" intro="Admission and contact messages sent from the website. Formspree also emails each one to the school inbox." />
      <Panel
        title={`${shown?.length ?? "…"} ${filter === "all" ? "in total" : STATUS.find((s) => s[0] === filter)?.[1].toLowerCase()}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Filter" className="flex gap-1">
              {([["all", "All"], ...STATUS] as const).map(([v, l]) => (
                <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)} className="rounded-sm border border-line px-3 py-1.5 text-[.9rem] aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white">{l}</button>
              ))}
            </div>
            {shown && shown.length > 0 && <Btn kind="line" onClick={() => exportCsv(shown)}>Export CSV</Btn>}
          </div>
        }
      >
        {shown === null ? <p className="text-ink-2">Loading…</p> : shown.length === 0 ? <Empty>No enquiries here.</Empty> : (
          <ul className="divide-y divide-line">
            {shown.map((e) => (
              <li key={e.id} className="grid gap-3 py-4 md:grid-cols-[1fr_auto]">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {e.parentName} <span className="ml-1 rounded-sm bg-paper px-2 py-0.5 text-[.8rem] font-medium capitalize text-ink-2">{e.kind}</span>
                  </p>
                  <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1.5 text-brand hover:text-action"><Phone aria-hidden size={14} /> {e.phone}</a>
                  {e.kind === "admission" && <p className="text-[.95rem]">{e.studentName} · {e.classApplying} · {e.admissionType}</p>}
                  {e.message && <p className="mt-1 whitespace-pre-line text-[.95rem] text-ink-2">{e.message}</p>}
                  <p className="mt-1 text-[.82rem] text-ink-2">{fmtDate(e.createdAt)}</p>
                  <input aria-label="Office note" defaultValue={e.note ?? ""} placeholder="Office note, e.g. called on Monday" maxLength={300} onBlur={(ev) => ev.target.value !== (e.note ?? "") && setStatus(e, e.status, ev.target.value.trim())} className={`${inputCls} mt-2 max-w-md !py-1.5`} />
                </div>
                <div className="flex items-start gap-2 md:flex-col md:items-end">
                  <select aria-label="Status" value={e.status} onChange={(ev) => setStatus(e, ev.target.value as E["status"])} className={`${inputCls} !w-auto !py-1.5`}>
                    {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                  {role === "admin" && <DeleteButton onDelete={async () => { await deleteDoc(doc(getDb(), "enquiries", e.id)); reload(); }} />}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
