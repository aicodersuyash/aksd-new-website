# Looking after the website

## Everyday updates (no code)

Everything the school office changes often is done at **theaksd.org/admin**:

| Task | Where | Who can do it |
|---|---|---|
| Post or remove a notice | Notices | admin, editor |
| Add photos to the gallery, hide a photo | Gallery | admin, editor |
| Add a form or circular for download | Downloads | admin, editor |
| See and mark enquiries, export them to Excel (CSV) | Enquiries | admin, editor |
| Open a marks sheet per class and exam, lock it, send it to Results | Marks entry | admin only |
| Fill in roll no., name, father's name and subject marks | Marks entry | teacher (only the classes and subjects given to them) |
| Upload, check and publish exam results | Results | admin only |
| Add teachers, give them classes and subjects, add or remove staff | Team | admin only |

Changes show on the website within a few seconds.

**Staff accounts:** give each person their own account (Team page). Use the **editor**
role unless they must handle results. Remove people who leave the school on the same day.

**Teachers and marks:**

1. Team, *Add a teacher*: name, email and a password you choose, then one row per class. Tick
   *Roll no., name and father's name* for the class teacher, and write the subjects (comma
   separated) the teacher marks, spelt the same as in the marks sheet. Give the teacher the
   email and password privately. *Edit classes* changes this later.
2. Marks entry, *Open a marks sheet*: class, exam, session and subjects (one per line, add
   `(grade)` for a grade-only subject). It can start with the students from the class's last sheet.
3. Teachers sign in at /admin and see only Marks entry. Each box saves when they leave it.
4. When the sheet is complete, *Lock sheet* (teachers can no longer change it), then
   *Send to Results*. Total, percentage and rank are worked out from the marks.
5. Results, *Check results*, then *Publish to website*.

## Changes that need the code

| What | File |
|---|---|
| Phone numbers, address, school codes, admission session (e.g. 2027–28) | `src/lib/site.ts` |
| Admission steps and documents list | `src/lib/admissions.ts` |
| Life stories of Anil Kumar Jha and Shakuntala Devi | `site.namesakes` in `src/lib/site.ts` |
| Fixed photo albums | `src/app/(site)/gallery/photos.ts` and `public/images/` |
| Page text | the page's file in `src/app/(site)/` |

Edit the file on GitHub (pencil icon) and click **Commit changes**. Cloudflare rebuilds
and publishes the site in about 5 minutes. If the build fails, the old version stays live
and Cloudflare shows the error under **Workers & Pages → aksd-website → Deployments**.

**Going back to an earlier version:** in the same Deployments list, open an older
deployment and click **Rollback**.

## Every new school session

1. Change `admissionSession` in `src/lib/site.ts` (for example `2028–29`).
2. Update dates on the Admissions page, and the fees in `src/lib/fees.ts`, if they changed. Use only official figures.
3. Post the admission notice in the dashboard.

## Monthly checklist (15 minutes)

- [ ] Open the site on a phone: home, notices, admissions form.
- [ ] Cloudflare dashboard → aksd-website → **Metrics**: look for errors (especially 1102).
- [ ] Firebase console → **Usage**: Firestore reads stay well under the free 50,000 a day.
- [ ] Dashboard → Enquiries: export to CSV and keep a copy (a simple backup).
- [ ] Google Search Console: check **Pages** for new errors.

## Every 3 months (developer or Claude)

- Update packages: `npm outdated`, then `npm update`, then `npm run build` and `npm run preview`.
  Next.js and `@opennextjs/cloudflare` must be updated together.
- Check `npm audit --omit=dev` shows 0 problems.
- Re-run the tests in `phase9/test/` of the project files (see `phase9/README.md`).

## Backups

The free Firebase plan has no automatic backup. Keep these safe:

- Exam result sheets (the Excel files you upload). Keep the originals.
- Enquiries: monthly CSV export (above).
- Firestore rules: a copy is in `firestore.rules` in this project.
- The website code: it is in GitHub.

## Security rules of thumb

- Nobody shares a dashboard password. Each person has their own account.
- Never put passwords, Firebase Admin keys or other secret keys in the code or in `.env.production`.
- Student data (marks, phone numbers) is never sent to Google Analytics. Keep it that way
  when adding new tracking.
- Do not publish claims the school cannot prove (for example "No. 1 school").
