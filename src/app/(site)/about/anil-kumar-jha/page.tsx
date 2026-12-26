import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Anil Kumar Jha",
  description: "Anil Kumar Jha (1942–2002) of Surihari village, after whom AKSD is named: his family, his work for the village, and his belief in education.",
  alternates: { canonical: "/about/anil-kumar-jha" },
  openGraph: og("/about/anil-kumar-jha"),
};

// The family's own account (Dec 2026), approved by the school. Like the rest of the site, this page
// covers education and social work only.
const facts: [string, string][] = [
  ["Born", "14 November 1942, Surihari village, Amarpur, now in Banka district, Bihar"],
  ["Father", "Pandit Pratap Narayan Jha, a scholar of astrology"],
  ["Grandfather", "Pandit Manohar Jha, honoured in royal courts"],
  ["Wife", "Shakuntala Devi"],
  ["Work", "Government Medical Practitioner and social worker"],
  ["Passed away", "2002"],
];

export default function AnilKumarJhaPage() {
  return (
    <>
      <PageHero
        title="Anil Kumar Jha"
        intro="Medical practitioner and social worker, 1942 to 2002. AKSD is named after him and his wife, Shakuntala Devi."
        crumbs={[{ href: "/about", label: "About us" }, { href: "/about/vision", label: "Our vision" }, { href: "/about/anil-kumar-jha", label: "Anil Kumar Jha" }]}
      >
        <p lang="hi" className="rise rise-2 mt-4 font-display text-[1.6rem] text-highlight">स्व. अनिल कुमार झा</p>
      </PageHero>

      <Section tone="white">
        <div className="grid items-start gap-14 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="prose-school">
            <p className="text-[1.15rem]">Anil Kumar Jha was a medical practitioner and social worker from Surihari, a village in present-day Banka district, Bihar. He spent his life working for education, social equality and the welfare of farmers.</p>

            <h2>Family background</h2>
            <p>He was born on 14 November 1942 into a respected Brahmin family of astrologers. His father, Pandit Pratap Narayan Jha, was a scholar of astrology, and his grandfather, Pandit Manohar Jha, was honoured in royal courts.</p>
            <p>Caste divisions were strong in the village at that time, and people from communities considered &ldquo;lower&rdquo; did not cross the threshold of his family home. He chose to change this.</p>

            <h2>Service to society</h2>
            <h3>Healthcare</h3>
            <p>He worked as a Government Medical Practitioner and was known locally as &ldquo;Doctor Sahab&rdquo;. He later resigned from government service to devote himself to social work, and continued to treat patients by visiting them at home.</p>
            <h3>Freedom and equality</h3>
            <p>His family had thirty-two bonded labourers, who were tied to their work by written bonds. He tore up the bonds and set them free. He also supported their children&apos;s education. One of those children became a teacher, another a junior engineer, and many more went on to build better lives.</p>
            <h3>Water and electricity for farmers</h3>
            <p>Each year before the paddy season, he led hundreds of farmers and labourers in clearing the irrigation channel, about 8 km long, that brought water to Surihari. In 1982, he applied for the village to be electrified so that farmers could irrigate their fields, and electricity later reached the village.</p>

            <h2>His beliefs</h2>
            <p>He was convinced that untouchability and caste discrimination would end only when the next generation was educated. He wanted education to reach every home, and every child to grow into a citizen the country could be proud of. A slogan associated with him expressed this outlook:</p>
            <blockquote className="not-prose my-8 border-l-4 border-highlight pl-6">
              <p lang="hi" className="font-display text-[1.45rem] leading-relaxed text-brand">अनिल झा का एक ही सपना,<br />पूरा समाज घर है अपना</p>
              <p className="mt-2 text-ink-2">&ldquo;Anil Jha has but one dream: that all of society is one home.&rdquo;</p>
            </blockquote>

            <p>He always thought ahead. He believed that to achieve anything, one must set the goal today and then keep to the path that leads there.</p>

            <h2>His legacy</h2>
            <p>He died in 2002. The crowd at his funeral procession was so large that the vehicle carrying him could barely move forward. In Surihari, residents of all ages still greet his family with the words <span lang="hi">&ldquo;अनिल झा ज़िन्दाबाद&rdquo;</span> (&ldquo;Long live Anil Jha&rdquo;) and <span lang="hi">&ldquo;अनिल झा अमर रहे&rdquo;</span> (&ldquo;May Anil Jha be remembered forever&rdquo;).</p>
            <p>In 2012, his son, Prof. Palan Kumar Jha, founded a school in Deoghar and named it after his parents: Anil Kumar Shakuntala Devi Residential School.</p>
          </Reveal>

          <Reveal delay={0.1} className="rounded-sm border border-line bg-paper p-7">
            <h2 className="text-[1.4rem]">In brief</h2>
            <dl className="mt-4">
              {facts.map(([k, v]) => (
                <div key={k} className="border-t border-line py-3.5">
                  <dt className="text-[.92rem] font-semibold text-ink-2">{k}</dt>
                  <dd className="mt-1">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </Section>

      <Section>
        <div lang="hi">
          <Reveal className="prose-school max-w-[68ch]">
            <h2 className="!mt-0">हिन्दी में</h2>
            <p>अनिल कुमार झा (1942–2002) बिहार के वर्तमान बांका ज़िले के सुरिहारी गाँव के गवर्नमेंट मेडिकल प्रैक्टिशनर और समाजसेवी थे। उनका जन्म 14 नवम्बर 1942 को एक प्रतिष्ठित ज्योतिषी परिवार में हुआ। उन्होंने अपना जीवन शिक्षा, सामाजिक समानता और किसानों के हित में लगाया।</p>
            <p>वे क्षेत्र में &ldquo;डॉक्टर साहब&rdquo; के नाम से जाने जाते थे। समाज सेवा के लिए उन्होंने सरकारी नौकरी से त्यागपत्र दिया और घर-घर जाकर लोगों का उपचार करते रहे।</p>
            <p>उन्होंने अपने परिवार के बत्तीस बंधुआ मज़दूरों को मुक्त किया और उनके बच्चों की शिक्षा में सहयोग दिया। वे हर वर्ष किसानों के साथ लगभग 8 किलोमीटर लंबे सिंचाई मार्ग की सफ़ाई कराते थे। 1982 में उन्होंने गाँव के विद्युतीकरण के लिए आवेदन किया, जिसके बाद गाँव में बिजली पहुँची।</p>
            <p>उनका विश्वास था कि नई पीढ़ी के शिक्षित होने पर ही छुआछूत और जातिगत भेदभाव समाप्त होगा। वे सदा आगे की सोचते थे और मानते थे कि लक्ष्य आज तय करके उसी राह पर चलते रहना चाहिए। इसी विचार को आगे बढ़ाते हुए उनके पुत्र प्रो. पालन कुमार झा ने 2012 में देवघर में इस विद्यालय की स्थापना की।</p>
          </Reveal>
        </div>
        <div className="mt-10"><Button href="/about/vision" variant="line">Back to our vision</Button></div>
      </Section>
    </>
  );
}
