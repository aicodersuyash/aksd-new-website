# AKSD Residential School website (new)

Next.js 16 rebuild of https://theaksd.org. The live site is untouched until launch.

## Run it on your computer
1. Install Node.js 20 or newer (https://nodejs.org).
2. In this folder:
   ```
   npm install
   copy .env.example .env.local    (Windows)   |   cp .env.example .env.local   (Mac/Linux)
   ```
   Fill `NEXT_PUBLIC_FIREBASE_API_KEY` in `.env.local` (same web key the current site uses).
3. `npm run dev` and open http://localhost:3000

`npm run build && npm start` runs the production version.

## Where things are
| Path | Purpose |
|---|---|
| `src/lib/site.ts` | School facts (name, address, phones, codes). Edit here and every page + Google data updates. |
| `src/lib/notices.ts` | Reads the existing Firestore `notices` collection (read-only, cached for 1 minute). |
| `src/lib/schema.ts` | Google structured data (School / EducationalOrganization). |
| `src/app/layout.tsx` | Fonts, header, footer, site-wide SEO tags. |
| `src/app/page.tsx` | Homepage, assembled from `src/components/home/*`. |
| `src/components/ui/Reveal.tsx` | Scroll animations (fade-up, photo wipe). |
| `src/components/home/Hero.tsx` | Hero: photo zoom + parallax, title reveal, Trikut ridge line. |
| `src/components/home/Journey.tsx` | "Since 2012" timeline with the line that grows on scroll. |
| `public/images/` | Photos, named for search engines. Replace with high-resolution originals using the same names. |

## Status
- Phase 3 (homepage) done. Other menu links point to pages built in Phase 4.
- Animations respect the visitor's "reduce motion" setting.
- No Firebase data is written by this site yet.

## Phase 5: Firebase

- `src/lib/firestore.ts`: small Firestore REST client for public data (no SDK shipped to visitors). Rules still apply to every call.
- `src/lib/notices.ts`, `src/lib/results.ts`: now use it.
- `src/lib/gallery.ts` + `src/app/media/gallery/[id]/route.ts`: photos from the `gallery` collection. Base64 photos are served as normal cached image files.
- `src/lib/downloads.ts`: the Downloads page reads `downloads`.
- `src/lib/enquiry.ts`: also saves to `enquiries` when `ENQUIRIES_TO_FIRESTORE=1`.
- `src/lib/firebase/client.ts`: Firebase Web SDK for the admin dashboard only.
- Rules and tests: project files `aksd-redesign/phase5/`.

Cache tags (`notices`, `gallery`, `downloads`) let the admin dashboard refresh pages right after an edit.

## Phase 6: admin dashboard (/admin)

- Public pages live in `src/app/(site)/` (with header and footer); the dashboard in `src/app/admin/` has its own layout and is noindex.
- `src/lib/admin/auth.tsx`: sign-in and role (admin / editor from Firestore `admins/{uid}`; the original admin uid is always admin).
- `src/lib/admin/verify.ts` + `src/app/admin/actions.ts`: server checks the Firebase ID token (Google public keys, no service account) before refreshing cached pages.
- `src/lib/admin/results-sync.ts`: secure results publishing (ported from the tested results-sync page).
- `src/lib/admin/image.ts`: photos are resized in the browser before upload.
- Local testing against emulators: set `NEXT_PUBLIC_FIREBASE_EMULATOR=1`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-aksd`. Never set this in production.
- Rules, tests and screenshots: project files `aksd-redesign/phase6/`.

## Phase 8: analytics

- `src/components/Analytics.tsx`: loads GA4 (`NEXT_PUBLIC_GA_ID`) or GTM (`NEXT_PUBLIC_GTM_ID`) on public pages only, with Consent Mode v2 (analytics cookies off until the visitor allows; ads always off).
- `src/lib/track.ts`: the only way to send events; it drops anything that looks like personal data.
- Events: generate_lead (form type only), phone_click, directions_click, file_download, video_play, outbound_click, result_lookup (found or not_found only).

## Phase 10: Going live (Cloudflare, free)

- Hosting: Cloudflare Workers free plan through OpenNext (`@opennextjs/cloudflare`).
  `wrangler.jsonc` and `open-next.config.ts` hold the settings. `.env.production` holds the public build settings.
- Data caching uses `unstable_cache` with tags (`src/lib/notices.ts`, `gallery.ts`, `downloads.ts`),
  because Next.js "Cache Components" are not yet reliable on Cloudflare. Dashboard edits call
  `revalidateTag`, so changes show at once.
- `npm run preview` runs the Cloudflare version locally; `npm run deploy` deploys from a computer that is signed in to Cloudflare.
- Step-by-step guides: `docs/DEPLOY.md` (first launch) and `docs/MAINTENANCE.md` (day-to-day care).
- `firestore.rules`: the rules to publish in Firebase before launch.
