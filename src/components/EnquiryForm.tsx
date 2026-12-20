"use client";
import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import * as m from "motion/react-m";
import { submitEnquiry, type EnquiryState } from "@/lib/enquiry";
import { track } from "@/lib/track";

const CLASSES = ["Nursery", "LKG", "UKG", ...Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`)];

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-medium">{label}</span>
      {children}
      {error && <span id={`${name}-err`} className="mt-1 block text-[.92rem] text-action">{error}</span>}
    </label>
  );
}

const input = "w-full rounded-sm border border-line bg-white px-3.5 py-3 outline-none transition-colors focus:border-brand aria-[invalid=true]:border-action";

export function EnquiryForm({ kind = "admission" }: { kind?: "admission" | "contact" }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(async (prev, fd) => {
    const r = await submitEnquiry(prev, fd);
    if (r.ok) track("generate_lead", { form: kind }); // no personal data is sent to analytics
    return r;
  }, { ok: false, message: "" });
  // Set after load (not during prerender) so the server can reject forms filled in under 3 seconds.
  const started = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);
  const e = state.errors ?? {};

  if (state.ok)
    return (
      <m.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="rounded-sm border border-line bg-white p-8 text-center" role="status">
        <CheckCircle2 aria-hidden size={44} className="mx-auto mb-3 text-[#15803d]" />
        <p className="font-display text-[1.5rem] text-brand">Enquiry sent</p>
        <p className="mt-1 text-ink-2">{state.message}</p>
      </m.div>
    );

  return (
    <form action={action} className="grid gap-5 rounded-sm border border-line bg-white p-6 shadow-[0_20px_50px_-30px_rgba(15,36,71,.35)] sm:grid-cols-2 sm:p-8" noValidate>
      <input type="hidden" name="kind" value={kind} />
      <input ref={started} type="hidden" name="started" defaultValue="0" />
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <Field label="Parent's name" name="parentName" error={e.parentName}>
        <input name="parentName" autoComplete="name" required aria-invalid={!!e.parentName} className={input} />
      </Field>
      <Field label="Mobile number" name="phone" error={e.phone}>
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" required aria-invalid={!!e.phone} className={input} />
      </Field>
      {kind === "admission" && (
        <>
          <Field label="Student's name" name="studentName" error={e.studentName}>
            <input name="studentName" required aria-invalid={!!e.studentName} className={input} />
          </Field>
          <Field label="Class applying for" name="classApplying" error={e.classApplying}>
            <select name="classApplying" required defaultValue="" aria-invalid={!!e.classApplying} className={input}>
              <option value="" disabled>Choose a class</option>
              {CLASSES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <fieldset className="sm:col-span-2">
            <legend className="mb-1.5 font-medium">Admission type</legend>
            <div className="flex flex-wrap gap-3">
              {["Day scholar", "Residential"].map((t) => (
                <label key={t} className="flex cursor-pointer items-center gap-2 rounded-sm border border-line px-4 py-2.5 has-[:checked]:border-brand has-[:checked]:bg-paper">
                  <input type="radio" name="admissionType" value={t} className="accent-[var(--color-brand)]" /> {t}
                </label>
              ))}
            </div>
            {e.admissionType && <span className="mt-1 block text-[.92rem] text-action">{e.admissionType}</span>}
          </fieldset>
        </>
      )}
      <div className="sm:col-span-2">
        <Field label={kind === "admission" ? "Message (optional)" : "Message"} name="message" error={e.message}>
          <textarea name="message" rows={4} maxLength={1000} aria-invalid={!!e.message} className={input} />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-sm bg-action px-6 py-3.5 font-semibold text-white transition-colors hover:bg-action-2 disabled:opacity-60">
          {pending ? "Sending…" : kind === "admission" ? "Send enquiry" : "Send message"}
        </button>
        {state.message && !state.ok && <p role="alert" className="text-action">{state.message}</p>}
      </div>
      <p className="text-[.9rem] text-ink-2 sm:col-span-2">Your details are used only by the school office to reply to you.</p>
    </form>
  );
}
