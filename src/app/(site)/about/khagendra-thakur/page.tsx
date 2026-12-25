import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Dr. Khagendra Thakur",
  description: "Dr. Khagendra Thakur (1937–2020), Hindi critic, poet and satirist, teacher of AKSD's founder, who inaugurated the school on 27 January 2013.",
  alternates: { canonical: "/about/khagendra-thakur" },
  openGraph: og("/about/khagendra-thakur"),
};

// Researched in December 2026 from the sources listed at the end of the page.
// The guru and disciple bond is the founder's family's own account. No photo until its rights are confirmed.
const books: { kind: string; titles: string[] }[] = [
  { kind: "Poetry", titles: ["धार एक व्याकुल", "रक्त कमल परती पर"] },
  { kind: "Criticism", titles: ["आलोचना के बहाने", "कविता का वर्तमान", "दिव्या का सौंदर्य", "रामधारी सिंह 'दिनकर': व्यक्तित्व और कृतित्व"] },
  { kind: "Satire", titles: ["देह धरे को दंड", "ईश्वर से भेंटवार्ता"] },
];

const readMore = [
  { href: "https://samalochan.com/khagendra-%E1%B9%ADhakura/", label: "His poems on Samalochan" },
  { href: "https://www.hindisamay.com/writer/%E0%A4%96%E0%A4%97%E0%A5%87%E0%A4%82%E0%A4%A6%E0%A5%8D%E0%A4%B0-%E0%A4%A0%E0%A4%BE%E0%A4%95%E0%A5%81%E0%A4%B0-Khagendra-thakur.cspx?id=798", label: "His writing on Hindi Samay" },
];

const sources = [
  { href: "https://www.business-standard.com/article/pti-stories/cpi-leader-khagendra-thakur-dies-at-82-120011301573_1.html", label: "Business Standard (PTI), 13 January 2020" },
  { href: "https://vaniprakashan.com/author/khagendra-thakur", label: "Vani Prakashan, author page" },
  { href: "https://www.prabhatkhabar.com/opinion/1371397", label: "Prabhat Khabar, tribute" },
];

const ext = { target: "_blank", rel: "noopener noreferrer", className: "font-semibold text-action underline decoration-1 underline-offset-4 hover:decoration-2" } as const;

export default function KhagendraThakurPage() {
  return (
    <>
      <PageHero
        title="Dr. Khagendra Thakur"
        intro="Hindi critic, poet and satirist, 9 September 1937 to 13 January 2020. Teacher of our founder, and the guest who inaugurated AKSD."
        crumbs={[{ href: "/about", label: "About us" }, { href: "/about/khagendra-thakur", label: "Dr. Khagendra Thakur" }]}
      >
        <p lang="hi" className="rise rise-2 mt-4 font-display text-[1.6rem] text-highlight">डॉ. खगेंद्र ठाकुर</p>
      </PageHero>

      <Section tone="white">
        <div className="grid items-start gap-14 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="prose-school">
            <h2 className="!mt-0">Early life and education</h2>
            <p>Dr. Khagendra Thakur was born on 9 September 1937 in Malini village, in what is now Godda district, Jharkhand. He went to school in Godda and studied at T.N.B. College, Bhagalpur.</p>
            <p>He completed his M.A. in Hindi at Patna University in 1959 and his Ph.D. at Bhagalpur University in 1969. His thesis was on the language of Chhayavadi poetry.</p>
            <h2>Teacher, editor and writer</h2>
            <p>He taught Hindi at Murarka College, Sultanganj, and edited the newspaper Janshakti. He served as general secretary of the Progressive Writers&apos; Association in Bihar, and later at the national level.</p>
            <p>He wrote about twenty books of criticism, poetry and satire.</p>
            <h2>His bond with AKSD</h2>
            <p>Our founder, Prof. Palan Kumar Jha, was a student at Murarka College. He regarded Dr. Thakur as his Gurudev, and Dr. Thakur treated him like a son. On 27 January 2013, Dr. Thakur inaugurated the school his student had founded.</p>
          </Reveal>
          <Reveal delay={0.1} className="rounded-sm border border-line bg-paper p-7">
            <h2 className="text-[1.4rem]">Selected books</h2>
            <dl className="mt-4">
              {books.map((b) => (
                <div key={b.kind} className="border-t border-line py-3.5">
                  <dt className="text-[.92rem] font-semibold text-ink-2">{b.kind}</dt>
                  <dd lang="hi" className="mt-1 space-y-0.5">{b.titles.map((t) => <p key={t}>{t}</p>)}</dd>
                </div>
              ))}
            </dl>
            <h2 className="mt-6 text-[1.2rem]">Read his work</h2>
            <ul className="mt-2 space-y-1.5">
              {readMore.map((l) => <li key={l.href}><a href={l.href} {...ext}>{l.label}</a></li>)}
            </ul>
          </Reveal>
        </div>
      </Section>

      <Section>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="text-[1.2rem]">Sources</h2>
            <ul className="mt-2 space-y-1 text-[.95rem]">
              {sources.map((s) => <li key={s.href}><a href={s.href} {...ext}>{s.label}</a></li>)}
            </ul>
          </div>
          <Button href="/about" variant="line">Back to About us</Button>
        </div>
      </Section>
    </>
  );
}
