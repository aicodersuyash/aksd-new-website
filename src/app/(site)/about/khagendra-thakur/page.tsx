import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Image from "next/image";
import assembly from "@public/images/leaders/dr-khagendra-thakur-aksd-assembly-2019-v2.jpg";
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

// Researched in December 2026 from: Business Standard (PTI) obituary, 13 Jan 2020; Vani Prakashan
// author page; Prabhat Khabar tribute. As a school, the site leaves out politics and religion, so his
// party and newspaper work and outside links to his writing are not shown.
// The guru and disciple bond is the founder's family's own account. The photo is a still from the family's own video of the 2019 assembly.
const books: { kind: string; titles: string[] }[] = [
  { kind: "Poetry", titles: ["धार एक व्याकुल", "रक्त कमल परती पर"] },
  { kind: "Criticism", titles: ["आलोचना के बहाने", "कविता का वर्तमान", "दिव्या का सौंदर्य", "रामधारी सिंह 'दिनकर': व्यक्तित्व और कृतित्व"] },
  { kind: "Satire", titles: ["देह धरे को दंड", "ईश्वर से भेंटवार्ता"] },
];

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
            <h2>Teacher and writer</h2>
            <p>He taught Hindi at Murarka College, Sultanganj. He served as general secretary of the Progressive Writers&apos; Association in Bihar and later at the national level.</p>
            <p>He wrote about twenty books of criticism, poetry and satire.</p>
            <h2>His bond with AKSD</h2>
            <p>Our founder, Prof. Palan Kumar Jha, was a student at Murarka College. He regarded Dr. Thakur as his Gurudev, and Dr. Thakur treated him like a son. On 27 January 2013, Dr. Thakur inaugurated the school his student had founded.</p>
            <p>He returned to AKSD on 24 January 2019 and addressed the students at the school assembly.</p>
            <h2>Dr. Thakur speaking to AKSD students</h2>
            <div className="not-prose flex flex-wrap items-center gap-8">
              <figure className="w-full max-w-[300px] shrink-0">
                {/* The family's own recording, trimmed before students' faces appear. Plays with sound only when tapped. */}
                <video controls playsInline preload="none" poster="/media/video/dr-khagendra-thakur-video-poster.jpg" width={220} height={400} className="h-auto w-full rounded-sm bg-ink">
                  <source src="/media/video/dr-khagendra-thakur-aksd-assembly-2019.mp4" type="video/mp4" />
                  Your browser can&apos;t play this video.
                </video>
                <figcaption className="mt-2.5 text-[.9rem] text-ink-2">School assembly, 24 January 2019. Video in Hindi.</figcaption>
              </figure>
              <blockquote className="max-w-[34ch]">
                <p lang="hi" className="font-display text-[1.45rem] leading-relaxed text-brand">तुम रजनी के चाँद बनोगे<br />या दिन के मार्त्तण्ड प्रखर?<br />एक बात है मुझे पूछनी,<br />फूल बनोगे या पत्थर?</p>
                <p className="mt-3 text-[.92rem] text-ink-2">Will you become the moon of the night, or the blazing sun of the day? I have one thing to ask you: will you become a flower or a stone?</p>
                <footer className="mt-3 text-[.95rem] font-semibold">Lines by Ramdhari Singh &apos;Dinkar&apos;, recited by Dr. Thakur to the students</footer>
              </blockquote>
            </div>
          </Reveal>
          <div>
          <figure className="mx-auto mb-8 max-w-[350px]">
            <Image src={assembly} alt="Dr. Khagendra Thakur speaking at a podium with the AKSD school crest" placeholder="blur" sizes="350px" className="w-full rounded-sm" preload loading="eager" fetchPriority="high" />
            <figcaption className="mt-2.5 text-[.9rem] text-ink-2">Dr. Khagendra Thakur addressing the AKSD school assembly, 24 January 2019</figcaption>
          </figure>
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
          </Reveal>
          </div>
        </div>
      </Section>

      <Section>
        <Button href="/about" variant="line">Back to About us</Button>
      </Section>
    </>
  );
}
