import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { MapEmbed } from "./MapEmbed";
import { directionsUrl, site } from "@/lib/site";

export function Visit() {
  return (
    <section id="visit" aria-labelledby="visit-h" className="border-t border-line bg-white py-24">
      <div className="wrap grid gap-16 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <h2 id="visit-h" className="h2-size">Visit the campus</h2>
          <address className="my-5 text-[1.12rem] not-italic">
            {site.address.line1}<br />{site.address.line2}, {site.address.region} {site.address.postalCode}
          </address>
          <ul className="mb-7">
            {site.phones.map((p) => (
              <li key={p.tel} className="grid grid-cols-[120px_1fr] border-t border-line py-3">
                <span className="text-ink-2">Phone</span>
                <a href={`tel:${p.tel}`} data-track="phone_click" className="underline underline-offset-4 hover:text-action">{p.display}</a>
              </li>
            ))}
            <li className="grid grid-cols-[120px_1fr] border-t border-line py-3"><span className="text-ink-2">Office hours</span>{site.hours}</li>
            <li className="grid grid-cols-[120px_1fr] border-t border-line py-3"><span className="text-ink-2">School day</span>{site.schoolDay}, changing slightly with the season</li>
            <li className="grid grid-cols-[120px_1fr] border-t border-line py-3"><span className="text-ink-2">Landmark</span>{site.address.landmark}</li>
          </ul>
          <Button href={directionsUrl} target="_blank" rel="noopener">Get directions</Button>
        </Reveal>
        <Reveal delay={0.12}>
          <MapEmbed query={site.mapsQuery} />
        </Reveal>
      </div>
    </section>
  );
}
