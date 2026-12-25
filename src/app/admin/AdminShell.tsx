"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, ClipboardPen, Download, FileSpreadsheet, Images, Inbox, LayoutDashboard, LogOut, Newspaper, ShieldAlert, Users, ExternalLink } from "lucide-react";
import { AuthProvider, useAuth, type Role } from "@/lib/admin/auth";
import { Btn, Field, inputCls, Notice } from "@/components/admin/ui";
import logo from "@public/images/brand/aksd-logo.jpg";

const NAV: { href: string; label: string; icon: typeof Bell; roles: Role[] }[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, roles: ["admin", "editor"] },
  { href: "/admin/notices", label: "Notices", icon: Bell, roles: ["admin", "editor"] },
  { href: "/admin/news", label: "News", icon: Newspaper, roles: ["admin", "editor"] },
  { href: "/admin/gallery", label: "Gallery", icon: Images, roles: ["admin", "editor"] },
  { href: "/admin/downloads", label: "Downloads", icon: Download, roles: ["admin", "editor"] },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, roles: ["admin", "editor"] },
  { href: "/admin/marks", label: "Marks entry", icon: ClipboardPen, roles: ["admin", "teacher"] },
  { href: "/admin/results", label: "Results", icon: FileSpreadsheet, roles: ["admin"] },
  { href: "/admin/team", label: "Team", icon: Users, roles: ["admin"] },
];
export const ADMIN_ONLY = ["/admin/results", "/admin/team"];
// Teachers may only open Marks entry; every other dashboard page sends them there.
const TEACHER_HOME = "/admin/marks";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <Gate>{children}</Gate>
    </AuthProvider>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const { user, role, loading, signOutNow } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const teacherAway = role === "teacher" && !path.startsWith(TEACHER_HOME);
  useEffect(() => { if (teacherAway) router.replace(TEACHER_HOME); }, [teacherAway, router]);
  if (loading) return <div className="grid min-h-dvh place-items-center text-ink-2">Loading…</div>;
  if (!user) return <SignIn />;
  if (!role)
    return (
      <Centered>
        <ShieldAlert aria-hidden size={36} className="text-action" />
        <h1 className="mt-3 text-[1.6rem]">No access yet</h1>
        <p className="mt-2 text-ink-2">You are signed in as {user.email ?? "this account"}, but it hasn&apos;t been given access yet. Teachers and staff: send this ID to the school&apos;s admin, who adds you on the Team page:</p>
        <code className="mt-3 block break-all rounded-sm bg-paper px-3 py-2 text-[.9rem]">{user.uid}</code>
        <Btn kind="line" className="mt-5" onClick={signOutNow}>Sign out</Btn>
      </Centered>
    );
  const blocked = (role !== "admin" && ADMIN_ONLY.some((p) => path.startsWith(p))) || teacherAway || (role === "editor" && path.startsWith(TEACHER_HOME));
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-blue-ink text-white lg:sticky lg:top-0 lg:h-dvh lg:border-b-0">
        <div className="flex items-center gap-3 px-5 py-4">
          <Image src={logo} alt="" width={36} height={36} className="rounded-full bg-white p-0.5" />
          <div className="leading-tight">
            <p className="font-display text-[1.05rem]">AKSD dashboard</p>
            <p className="text-[.8rem] capitalize text-white/70">{role}</p>
          </div>
        </div>
        <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {NAV.filter((n) => n.roles.includes(role)).map((n) => {
            const on = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={`flex shrink-0 items-center gap-3 rounded-sm px-3 py-2.5 text-[.95rem] transition-colors ${on ? "bg-white/15 text-white" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
                <n.icon aria-hidden size={18} /> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden px-3 lg:absolute lg:bottom-4 lg:block lg:w-full">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-sm px-3 py-2 text-[.9rem] text-white/80 hover:bg-white/10"><ExternalLink aria-hidden size={16} /> View website</Link>
          <button type="button" onClick={signOutNow} className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left text-[.9rem] text-white/80 hover:bg-white/10"><LogOut aria-hidden size={16} /> Sign out</button>
          <p className="truncate px-3 pt-2 text-[.8rem] text-white/50">{user.email}</p>
        </div>
      </aside>
      <main id="main" className="min-w-0 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mb-4 flex justify-end gap-2 lg:hidden">
          <Link href="/" target="_blank" className="rounded-sm px-3 py-2 text-[.9rem] text-brand hover:bg-white">View website</Link>
          <Btn kind="line" onClick={signOutNow}>Sign out</Btn>
        </div>
        <div className="mx-auto max-w-6xl">{teacherAway ? <p className="text-ink-2">Opening marks entry…</p> : blocked ? <Notice kind="error">Only an admin can open this page.</Notice> : children}</div>
      </main>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-paper p-4">
      <div className="w-full max-w-md rounded-sm border border-line bg-white p-8 shadow-[0_20px_50px_-30px_rgba(15,36,71,.35)]">{children}</div>
    </div>
  );
}

function SignIn() {
  const { signInEmail, signInGoogle } = useAuth();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<void>) {
    setErr(""); setBusy(true);
    try { await fn(); } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      setErr(code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found") ? "The email or password is wrong." : code.includes("popup") ? "The Google window was closed before signing in." : "Sign-in failed. Check your connection and try again.");
    } finally { setBusy(false); }
  }
  return (
    <Centered>
      <div className="mb-6 flex items-center gap-3">
        <Image src={logo} alt="" width={44} height={44} className="rounded-full" />
        <div>
          <h1 className="text-[1.5rem] leading-tight">AKSD dashboard</h1>
          <p className="text-[.92rem] text-ink-2">For school staff only</p>
        </div>
      </div>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          run(() => signInEmail(String(f.get("email")).trim(), String(f.get("password"))));
        }}
      >
        <Field label="Email"><input name="email" type="email" autoComplete="username" required className={inputCls} /></Field>
        <Field label="Password"><input name="password" type="password" autoComplete="current-password" required className={inputCls} /></Field>
        {err && <Notice kind="error">{err}</Notice>}
        <Btn type="submit" busy={busy} className="w-full">Sign in</Btn>
      </form>
      <div className="my-4 text-center text-[.9rem] text-ink-2">or</div>
      <Btn kind="line" className="w-full" disabled={busy} onClick={() => run(signInGoogle)}>Sign in with Google</Btn>
    </Centered>
  );
}
