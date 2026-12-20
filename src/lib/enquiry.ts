"use server";
// Admission / contact enquiry. Runs on the server only.
// 1. Always forwards to the same Formspree form the current site uses, so enquiries keep
//    reaching the school's inbox.
// 2. When ENQUIRIES_TO_FIRESTORE=1 it also saves a copy in the Firestore `enquiries`
//    collection for the admin dashboard. Turn this on only after the phase 5 rules are
//    deployed: they let the public create an enquiry but never read one.
// Nothing personal is sent to analytics.
import { createDocument } from "./firestore";

export type EnquiryState = { ok: boolean; message: string; errors?: Record<string, string> };

const CLASSES = ["Nursery", "LKG", "UKG", ...Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`)];

export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Spam protection: hidden field real visitors never fill, plus a minimum fill time.
  if (String(form.get("website") ?? "")) return { ok: true, message: "Thank you. The school office will call you soon." };
  const started = Number(form.get("started") ?? 0);
  if (started && Date.now() - started < 3000) return { ok: false, message: "Please take a moment to check your details, then send again." };

  const v = (k: string) => String(form.get(k) ?? "").trim();
  const data = {
    parentName: v("parentName"),
    phone: v("phone").replace(/[\s-]/g, ""),
    studentName: v("studentName"),
    classApplying: v("classApplying"),
    admissionType: v("admissionType"),
    message: v("message").slice(0, 1000),
    kind: v("kind") === "contact" ? "contact" : "admission",
  };
  const errors: Record<string, string> = {};
  if (data.parentName.length < 2) errors.parentName = "Enter the parent's name.";
  if (!/^(\+91)?[6-9]\d{9}$/.test(data.phone)) errors.phone = "Enter a 10-digit Indian mobile number.";
  if (data.kind === "admission") {
    if (data.studentName.length < 2) errors.studentName = "Enter the student's name.";
    if (!CLASSES.includes(data.classApplying)) errors.classApplying = "Choose a class.";
    if (!["Day scholar", "Residential"].includes(data.admissionType)) errors.admissionType = "Choose day scholar or residential.";
  } else if (data.message.length < 5) errors.message = "Write a short message.";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };

  const endpoint = process.env.FORMSPREE_ENDPOINT || "https://formspree.io/f/xdapabeo";
  const [mailed, saved] = await Promise.all([
    fetch(endpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ ...data, _subject: `New ${data.kind} enquiry from the website` }) })
      .then((r) => r.ok)
      .catch(() => false),
    process.env.ENQUIRIES_TO_FIRESTORE === "1" ? createDocument("enquiries", { ...data, status: "new", createdAt: new Date() }).catch(() => false) : Promise.resolve(false),
  ]);
  if (!mailed && !saved) return { ok: false, message: "The enquiry could not be sent right now. Please call +91 79033 81982." };
  return { ok: true, message: "Thank you. The school office will call you soon." };
}
