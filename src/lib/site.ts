// Single source of truth for school facts. Every page, the footer and the
// structured data (JSON-LD) read from here, so details stay consistent.
// Later (Phase 5) these values will be editable from the admin dashboard.

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://theaksd.org",
  name: "Anil Kumar Shakuntala Devi Residential School",
  shortName: "AKSD Residential School",
  motto: { hi: "आत्मदीपो भव", en: "Be a light unto yourself" },
  values: "ज्ञान, संस्कार, नेतृत्व, स्वावलंबन",
  founded: "2012-02-29",
  inaugurated: "2013-01-27",
  society: "Sishupalan Educational & Welfare Society",
  societyReg: "69/2019",
  jacCode: "420214",
  udise: "20070131901",
  classes: "Nursery to Class 10",
  // Approved by the school, Dec 2026. JAC board, NCERT books and pattern.
  medium: "English, with some Hindi medium for better understanding",
  curriculum: "NCERT books and pattern",
  // Change this one value when a new admission season opens; every page follows.
  admissionSession: "2027–28",
  address: {
    line1: "Chandayan (Shankardham), Kharagdiha",
    line2: "Mohanpur Block, Deoghar",
    locality: "Deoghar",
    region: "Jharkhand",
    postalCode: "814157",
    country: "IN",
    landmark: "Near Trikut Pahar",
  },
  phones: [
    { display: "+91 79033 81982", tel: "+917903381982" },
    { display: "+91 79039 36449", tel: "+917903936449" },
  ],
  // Office and parents' visiting hours.
  hours: "Every day, 7 AM to 6 PM",
  // The school day, approved Dec 2026. It shifts a little with the season.
  schoolDay: "7:30 AM to 1:30 PM",
  social: {
    youtube: "https://youtube.com/@aksdrs",
    facebook: "https://facebook.com/aksdrs",
  },
  mapsQuery: "Anil Kumar Shakuntala Devi Residential School, Deoghar",
  // The school's own Google Maps listing ("Anil Kumar Shakuntala Devi Residential School").
  // Directions use these so they lead to the campus gate, not a nearby address match.
  maps: { lat: 24.492692, lng: 86.818411, placeId: "ChIJvxmNP6oY8TkRun7Ex6_NzBg" },
} as const;

/** Google Maps directions to the school's exact listing. */
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.maps.lat},${site.maps.lng}&destination_place_id=${site.maps.placeId}`;
/** The school's Google Maps listing. */
export const placeUrl = `https://www.google.com/maps/search/?api=1&query=${site.maps.lat},${site.maps.lng}&query_place_id=${site.maps.placeId}`;

// The two people the school is named after: the founder's parents.
// Add each person's story to `story` (one paragraph per string) and a photo path
// when the family supplies them; the About page shows them automatically.
export const namesakes = [
  { name: "Anil Kumar Jha", hi: "अनिल कुमार झा", relation: "Father of Prof. Palan Kumar Jha", story: [] as string[], photo: undefined as string | undefined },
  { name: "Shakuntala Devi", hi: "शकुंतला देवी", relation: "Mother of Prof. Palan Kumar Jha", story: [] as string[], photo: undefined as string | undefined },
];

export const nav = [
  { href: "/about", label: "About" },
  { href: "/academics", label: "Academics" },
  { href: "/campus-life", label: "Campus life" },
  { href: "/facilities", label: "Facilities" },
  { href: "/contact", label: "Contact" },
] as const;

export const quickLinks = [
  { href: "/results", label: "Results" },
  { href: "/notices", label: "Notices" },
  { href: "/news", label: "News" },
  { href: "/downloads", label: "Downloads" },
] as const;
