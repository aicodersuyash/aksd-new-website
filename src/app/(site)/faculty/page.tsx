import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { Leaders } from "@/components/home/Leaders";

export const metadata: Metadata = {
  title: "Faculty",
  description: "The founder, principal and teachers of AKSD Residential School, Deoghar, a JAC-affiliated school for Nursery to Class 10.",
  alternates: { canonical: "/faculty" },
  openGraph: og("/faculty"),
};

// Teacher profiles come from the admin dashboard (Firestore `faculty`, Phase 6).
// Until the school adds them, this page shows the leadership only.
type Teacher = { name: string; subject: string; qualification?: string };
const teachers: Teacher[] = [];

export default function FacultyPage() {
  return (
    <>
      <PageHero title="Faculty" intro="The people who lead and teach at AKSD." crumbs={[{ href: "/faculty", label: "Faculty" }]} />
      <Leaders />
      <Section title="Our teachers">
        {teachers.length ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {teachers.map((t) => <li key={t.name} className="rounded-sm border border-line bg-white p-5"><b>{t.name}</b><p className="text-accent-ink">{t.subject}</p>{t.qualification && <p className="text-ink-2">{t.qualification}</p>}</li>)}
          </ul>
        ) : (
          <Reveal className="max-w-[60ch] rounded-sm border border-dashed border-line bg-white p-8">
            <p className="text-[1.1rem]">Teacher profiles will be added here by the school office.</p>
            <p className="mt-2 text-ink-2">To speak with a class teacher, please call the office.</p>
            <div className="mt-5"><Button href="/contact">Contact the office</Button></div>
          </Reveal>
        )}
      </Section>
    </>
  );
}
