import { placeUrl, site } from "./site";

// JSON-LD for Google. Only verified facts from site.ts are used.
// School is a subtype of EducationalOrganization (and of LocalBusiness-like Place data
// through address, hours and map), which is what powers the knowledge panel and maps.
export function schoolJsonLd() {
  const mapUrl = placeUrl;
  return {
    "@context": "https://schema.org",
    "@type": ["School", "EducationalOrganization"],
    "@id": `${site.url}/#school`,
    name: site.name,
    alternateName: [site.shortName, "AKSD School", "AKSD Deoghar"],
    url: site.url,
    logo: `${site.url}/images/brand/aksd-logo.jpg`,
    image: [`${site.url}/images/og/aksd-residential-school-deoghar.jpg`, `${site.url}/images/campus/aksd-school-entrance-gate.jpg`],
    description: "JAC-affiliated co-educational day and residential school for Nursery to Class 10 in Deoghar, Jharkhand, on a 3-acre campus at the foot of Trikut Pahar.",
    slogan: `${site.motto.hi} (${site.motto.en})`,
    foundingDate: site.founded,
    founder: { "@type": "Person", name: "Prof. Palan Kumar Jha" },
    telephone: site.phones[0].tel,
    contactPoint: site.phones.map((p) => ({ "@type": "ContactPoint", telephone: p.tel, contactType: "admissions", areaServed: "IN", availableLanguage: ["en", "hi"] })),
    address: {
      "@type": "PostalAddress",
      streetAddress: `${site.address.line1}, Mohanpur Block`,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    hasMap: mapUrl,
    geo: { "@type": "GeoCoordinates", latitude: site.maps.lat, longitude: site.maps.lng },
    areaServed: [{ "@type": "City", name: "Deoghar" }, { "@type": "AdministrativeArea", name: "Jharkhand" }],
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "07:00", closes: "18:00" }],
    identifier: [
      { "@type": "PropertyValue", propertyID: "JAC affiliation code", value: site.jacCode },
      { "@type": "PropertyValue", propertyID: "UDISE code", value: site.udise },
    ],
    parentOrganization: { "@type": "Organization", name: site.society },
    sameAs: [site.social.youtube, site.social.facebook],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: site.shortName,
    alternateName: site.name,
    inLanguage: "en-IN",
    publisher: { "@id": `${site.url}/#school` },
  };
}
