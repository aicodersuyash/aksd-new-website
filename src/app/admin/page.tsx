"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, getCountFromServer, query, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import { useAuth } from "@/lib/admin/auth";
import { PageTitle } from "@/components/admin/ui";

export default function Overview() {
  const { user, role } = useAuth();
  const [counts, setCounts] = useState<Record<string, number | null>>({});
  useEffect(() => {
    const db = getDb();
    const q: [string, ReturnType<typeof query>][] = [
      ["notices", query(collection(db, "notices"))],
      ["photos", query(collection(db, "gallery"))],
      ["downloads", query(collection(db, "downloads"))],
      ["new enquiries", query(collection(db, "enquiries"), where("status", "==", "new"))],
    ];
    q.forEach(([k, qq]) => getCountFromServer(qq).then((s) => setCounts((c) => ({ ...c, [k]: s.data().count }))).catch(() => setCounts((c) => ({ ...c, [k]: null }))));
  }, []);
  const cards: [string, string][] = [["notices", "/admin/notices"], ["photos", "/admin/gallery"], ["downloads", "/admin/downloads"], ["new enquiries", "/admin/enquiries"]];
  return (
    <>
      <PageTitle title={`Welcome${user?.displayName ? `, ${user.displayName}` : ""}`} intro="Changes you save here appear on the website within a few seconds." />
      <div className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([k, href]) => (
          <Link key={k} href={href} className="bg-white p-5 transition-colors hover:bg-paper">
            <p className="font-display text-[2.2rem] leading-none text-brand">{counts[k] === undefined ? "…" : counts[k] === null ? "–" : counts[k]}</p>
            <p className="mt-1 capitalize text-ink-2">{k}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Link href="/admin/notices#new" className="rounded-sm border border-line bg-white p-5 hover:border-brand"><b>Post a notice</b><p className="text-ink-2">Holidays, exams, results and events.</p></Link>
        <Link href="/admin/gallery" className="rounded-sm border border-line bg-white p-5 hover:border-brand"><b>Upload photos</b><p className="text-ink-2">Photos are resized automatically before upload.</p></Link>
        {role === "admin" && <Link href="/admin/results" className="rounded-sm border border-line bg-white p-5 hover:border-brand"><b>Publish exam results</b><p className="text-ink-2">Upload the class sheet, check it, then publish.</p></Link>}
        <Link href="/admin/enquiries" className="rounded-sm border border-line bg-white p-5 hover:border-brand"><b>Answer enquiries</b><p className="text-ink-2">Admission and contact messages from the website.</p></Link>
      </div>
    </>
  );
}
