# Putting the new website live (Cloudflare, free plan)

This guide takes the new site from your computer to the internet. It is written so
that you can follow it without being a developer. It takes about 45 minutes the first time.

**What it costs:** nothing. Everything below uses Cloudflare's free plan and the free
(Spark) Firebase plan. No card is needed.

**What stays safe:** the current site at theaksd.org keeps working until the very last
step (Part 6), and you can undo that step in minutes.

---

## Before you start

You need:

- A **GitHub** account (free), with this project in a **new, private** repository.
  Do not use the repository of the current site.
- A **Cloudflare** account (free): https://dash.cloudflare.com/sign-up
- Access to the **Firebase console** for the new site's project `aksd-school-web`.
- Access to wherever **theaksd.org** was bought (the "domain registrar"). Only needed for Part 6.

---

## Part 1. Publish the new Firestore rules (Firebase)

The new site needs the Phase 6 rules. They also close the gap where anyone could read
every student's marks.

1. Open https://console.firebase.google.com and choose **aksd-school-web**.
2. Go to **Firestore Database → Rules**. (The new site uses its own project, **aksd-school-web**. The old **aksd-school** project is left as it is.)
3. Copy the old rules into a text file on your computer first, as a backup.
4. Replace everything with the contents of `firestore.rules` (in this project) and click **Publish**.

What these rules change is explained in `phase6/README.md` (project files). If something breaks,
paste the backup back in and click Publish.

## Part 2. Create the two free storage spaces (Cloudflare)

The site keeps a copy of each page ready so it loads fast. It needs two small free storage spaces.

1. Sign in to https://dash.cloudflare.com.
2. Go to **Storage & databases → Workers KV → Create**. Name it `aksd-website-cache`.
   Copy its **ID** (a long code).
3. Go to **Storage & databases → D1 SQL database → Create**. Name it `aksd-website-tags`.
   Copy its **Database ID**.
4. Open `wrangler.jsonc` in this project and replace:
   - `REPLACE_WITH_KV_ID` with the KV ID
   - `REPLACE_WITH_D1_ID` with the D1 Database ID

   Save and push this change to GitHub. (Or send the two IDs to Claude and it will do it.)

These IDs are not secrets.

## Part 3. Connect GitHub to Cloudflare (first deploy)

1. In Cloudflare go to **Workers & Pages → Create → Import a repository**.
2. Connect your GitHub account and pick the new private repository.
3. Fill in:
   - **Project name:** `aksd-website` (must match `name` in `wrangler.jsonc`)
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
   - **Root directory:** leave empty (or the folder name, if the project is inside a folder)
4. Click **Deploy**. The first build takes about 5 minutes.

When it finishes, Cloudflare shows an address like
`https://aksd-website.<your-name>.workers.dev`. That is the new site, live on the internet
but not yet on theaksd.org.

From now on, **every change pushed to GitHub is deployed automatically.**

> The public settings (Firebase web config, site address) are in `.env.production`.
> You do not need to type any variables into Cloudflare.

## Part 4. Turn on image resizing (Cloudflare)

The site makes each photo the right size for each phone. This uses Cloudflare Images,
which is free up to 5,000 new sizes a month (the site needs a few hundred).

If photos look broken on the workers.dev address, go to **Images** in the Cloudflare
dashboard and click **Enable** (free plan). Then click **Retry deployment** on the Worker.

## Part 5. Check the new site

On the workers.dev address, check on your phone:

- [ ] Home page, menu, and every page open.
- [ ] Notices show the real notices.
- [ ] An admission enquiry arrives in the school email (from Formspree).
- [ ] `/admin`: sign in with your admin email and password. You see the dashboard.
- [ ] Post a test notice in the dashboard. It appears on the site within a few seconds.
      Then delete it.
- [ ] Results: search with a roll number and father's name from a published sheet.

If anything is wrong, stop here. The current theaksd.org is still unchanged.

## Part 6. Move theaksd.org to the new site

This is the step that replaces the current site. Do it when the school office is ready.

**Photos to know about:** two photos on the Dr. Khagendra Thakur page (`dr-khagendra-thakur-writing.jpg`,
first published on Samalochan, and `dr-khagendra-thakur-portrait.jpg`, from Amar Ujala) carry their credits.
The school approved using them. If an owner objects, delete their two entries in `photos` in
`src/app/(site)/about/khagendra-thakur/page.tsx` and the two files in `public/images/leaders/`.

1. In Cloudflare: **Add a domain → theaksd.org → Free plan.**
   Cloudflare copies the existing DNS records. Check that they look like the ones at your registrar.
2. Cloudflare gives you **two nameservers** (for example `ana.ns.cloudflare.com`).
   At your domain registrar, replace the current nameservers with these two.
   Email at @theaksd.org (if any) keeps working because the records were copied.
3. Wait until Cloudflare says the domain is **Active** (usually under an hour, sometimes up to a day).
4. Open the Worker **aksd-website → Settings → Domains & Routes → Add → Custom domain**.
   Add `theaksd.org`, then add `www.theaksd.org` too.
   If Cloudflare says a DNS record already exists (the old GitHub Pages one), delete that
   record under **DNS → Records** first, then add the custom domain again.
5. Open https://theaksd.org. You should see the new site.

**To undo:** remove the custom domains from the Worker and add back the old GitHub Pages
DNS records (Cloudflare kept a copy in step 1). The old site returns within minutes.

The old addresses (`/notices.html`, `/gallery.html`, `/results.html`, `/index.html`)
redirect to the new pages automatically, so Google links keep working.

## Part 7. After launch

1. **Firebase sign-in:** in Firebase **Authentication → Settings → Authorized domains**,
   add `theaksd.org` and the workers.dev address if they are not there.
2. **Google Search Console:** add `theaksd.org` as a Domain property (Cloudflare can add
   the DNS record for you), then submit `https://theaksd.org/sitemap.xml`.
   See `phase8/README.md` in the project files.
3. **Google Analytics:** put your `G-...` ID into `NEXT_PUBLIC_GA_ID` in `.env.production`
   and push to GitHub.
4. **Enquiries in the dashboard:** set `ENQUIRIES_TO_FIRESTORE=1` in `.env.production`
   and push, so each enquiry is also saved in the dashboard.
5. Run https://pagespeed.web.dev on the home page.

---

## Free plan limits (what to watch)

| Limit (free plan) | What the site uses |
|---|---|
| 100,000 page requests a day | A busy day for a school site is a few thousand. |
| 10 ms of processing per request | Most pages are served ready-made and use far less. |
| KV: 1,000 saves a day | A page is saved only when it changes. |
| Images: 5,000 new sizes a month | A few hundred. |
| Builds: 3,000 minutes a month | Each deploy is about 5 minutes. |

If the dashboard in Cloudflare ever shows **Error 1102 (CPU limit)** often, the fix is
the Workers Paid plan (US$5 a month), with no code changes.

## Running the Cloudflare version on your own computer (optional)

This works on Mac and Linux. On Windows, use WSL (Windows Subsystem for Linux).

```
npm install
npm run preview      # builds for Cloudflare and opens it at http://localhost:8787
```
