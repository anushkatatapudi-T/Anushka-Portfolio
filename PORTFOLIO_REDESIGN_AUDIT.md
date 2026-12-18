# Portfolio redesign and admin dashboard audit

Date: 16 December 2026 (Asia/Calcutta)

## Scope and preservation

Enhanced the existing Next.js App Router portfolio and its existing `/admin/login` and `/admin/dashboard/*` routes. No second portal, technology migration, production deployment, dependency installation, or storage migration was performed.

The user's Section 11 explicitly authorizes admin enhancements and security fixes; it takes precedence over the earlier pasted prohibition on changing admin functionality. The existing JWT/password environment-variable authentication mechanism, HTTP-only session cookie name, route names, and content field names are retained. Insecure hardcoded password and signing-secret fallbacks have been removed.

The user explicitly chose **keep the existing schema** and **approve planning durable storage changes**. Infrastructure implementation remains unapproved and has not been undertaken.

- `data/db.json` is byte-for-byte unchanged. SHA-256: `A71CCFB56598054878AD90277EC301421500D134766B49CED24B725E21FB3872`.
- Existing personal information, projects, certificates, achievements, photographs, PDF resume, messages and social URLs were not edited or deleted.
- No existing files or directories were deleted, renamed or moved. Existing route files now delegate repeated form/API logic to shared modules.
- Database schema, package manifest/lockfile, environment files, deployment configuration, `next.config.js`, Apache proxy and `.htaccess` are unchanged.
- This is a newly created audit report; no previous audit report was found or overwritten.

## Architecture and initial implementation plan

The portfolio is a Next.js 14/React 18 application with Tailwind CSS and Lucide icons. Server components and API handlers read `data/db.json` through `lib/db.ts`; assets live in `public/uploads`. There is no connected SQL database or external object store. The PHP file proxies the local Apache `/portfolio` path to Next.js. Vercel uses an empty base path, while local builds use `/portfolio`.

The plan prepared after inspection was:

1. Protect existing admin pages/APIs, remove credential fallbacks and stop public disclosure of private data.
2. Consolidate existing editors and CRUD validation without introducing fields or replacing the backend.
3. Add safe uploads, previews, publication controls, filtering and ordering using existing fields and array positions.
4. Apply a shared visual system and integrate recruiter, journey, theme, resume and gallery interactions.
5. Test against disposable data copies, inspect responsive browser behavior, and document unresolved hosting/schema constraints.

Both supplied remote pages were attempted through the web tool, but that tool could not retrieve them. The implementation follows the requested original editorial/light design direction; no proprietary template source or assets were copied. The deployed production site was not modified or tested with write requests.

## Confirmed initial issues and fixes

| Initial finding | Implemented behavior |
| --- | --- |
| Hardcoded authentication secret and password fallback, including a password that bypassed the configured value | Environment-only authentication, constant-time hashed comparison, explicit HS256 verification, fail-closed behavior when configuration is missing |
| Dashboard had no server-side access guard | Shared dashboard layout checks the existing session before rendering and redirects unauthenticated requests |
| Messages GET/PATCH/DELETE had no authorization | Every message operation verifies administrator authorization |
| Aggregate public API spread the complete database, including contact messages | Explicit public-data allowlist excludes messages and other private data |
| Individual content GET endpoints returned drafts/hidden records publicly | Anonymous responses contain only published/visible content; authenticated editors retain access to all records |
| Upload route accepted arbitrary file contents and extensions | Authenticated PNG/JPEG/WebP/PDF upload with size, MIME/extension and file-signature validation; SVG and mismatches rejected |
| Database writes overwrote the JSON file directly | Temporary-file write followed by atomic rename reduces partial-write corruption |
| Editors inconsistently exposed fields and lacked search/preview/error handling | Shared editor exposes all supported fields, search, category/status filters, preview, confirmed deletion and save/error notices |
| Hardcoded `/portfolio` URLs broke empty-base-path deployments | API/media helpers use Next's build-injected base path; navigation uses Next links/router |
| Contact form retried failures against another URL | One write request per submit; server validates field types, email, whitespace and lengths before saving |
| Message UI changed optimistically without checking success | Message status/deletion changes apply after successful API responses, with error notices |
| Modal accessibility incomplete | Native dialog provides focus trapping, Escape handling and focus restoration for content preview, case studies, certificates, recruiter mode, gallery and delete confirmation |
| Gallery categories hardcoded | Filters derive from saved categories; cards are keyboard operable |
| No project technology filters or certificate category filters | Both derive options from actual published records |

## Admin dashboard improvements

- Existing sidebar and routes retained. Mobile sidebar has a toggle, current-route indicator and logout error reporting. Offscreen mobile navigation is hidden from keyboard navigation.
- Overview counts projects, certificates, achievements, skills, gallery images, education, experience, contact messages and page views. Counts refresh every **15 seconds**, rather than using a websocket or claiming instantaneous push updates.
- Projects: title, type, short/full description, technologies, image, live/GitHub links, contribution, features, challenges, learning outcomes, status and order.
- Certifications: title, issuer, date, credential ID, verification link, image/PDF, category, description and status.
- Achievements: title, event, organization, description, date, image, category and status.
- Skills: name, category, existing Lucide icon name, order and visibility.
- Education: institution, degree, specialization, start/end year, grade, description and order.
- Experience: organization, position, start/end date, description, responsibilities, logo and order.
- Gallery: photograph, title, caption, category and visibility.
- Profile and learning: name, professional title, short/full biography, profile image, career goal and existing learning-interest topic array.
- Social links/resume: LinkedIn, GitHub, contact email and resume PDF upload/path.
- All collection editors support add/edit/delete and unsaved field/image previews. Profile/socials are singleton editors and therefore update/preview rather than add/delete an entire profile.
- Existing `status` fields provide draft/published controls. Existing `visible` fields provide hidden/published controls. Education, experience, profile and socials publish immediately on save; the UI states this explicitly.
- Projects, certificates and achievements have move-up/down actions. Certificate/achievement ordering persists through array order, without adding schema fields. Projects also update their existing `order` field.
- Save is disabled while an upload is pending. Server validation returns actionable errors. Deletion requires confirmation.
- Preview is a field-by-field preview, with image/PDF links, rather than an exact replica of every public component.

## Public design and feature changes

- Warm off-white surfaces, dark typography, rust accents, refined borders, larger headings and an original asymmetric hero using the unchanged original portrait.
- Shared light/dark styling across portfolio and dashboard. Only theme preference uses localStorage; portfolio content is stored on the server. The default is light. A remembered dark preference applies after client hydration, so a brief light-theme flash is still possible.
- Responsive navigation, section anchors and Back to Top retained. Resume navigation remains compatible with `#experience` and `#education`.
- About layout and original information preserved; statistics use counts from published data and animate without invented percentages.
- Recruiter Mode presents actual skills, projects, education, achievements and the existing resume.
- Developer Journey derives chronological entries from existing education, certification and achievement dates. Currently Learning derives from existing interests.
- Education/Experience/Skills/Achievements resume tabs support arrow, Home and End key navigation.
- Project filters and original case-study content; certificate filtering, zoom, full-screen request, original-file and verification links; masonry gallery with next/previous, Escape, keyboard opening and swipe handlers.
- Copy Email has success/manual-copy feedback. Scroll progress, short entrance animations and subtle decorative motion are included. Reduced-motion preferences disable animation/smooth scrolling.
- Non-hero project/certificate/gallery/achievement images use lazy loading and asynchronous decoding. No animation library or new dependency was introduced.
- Contact success means the message was saved to the existing backend, **not that an email was sent**. No outbound email service was added.

## Security checks

- Existing JWT cookie session remains HTTP-only and SameSite Strict; production cookies also use Secure. Production therefore requires HTTPS, including when testing a production build locally.
- No fallback password/signing key remains in application code. Authentication requires the existing `ADMIN_PASSWORD` and `JWT_SECRET` variables; the signing secret must contain at least 32 characters. Missing configuration returns 503, and token verification fails closed. Environment variables were not set or changed for the actual application.
- The old fallback credentials must be treated as compromised; the owner should configure strong server-side values and rotate any reused secrets before deployment. No credential values are reproduced in this report.
- Mutation APIs check authorization before parsing/writing. Middleware rejects cross-site browser mutations using Origin/Host and Sec-Fetch-Site checks. Same-site cookies provide an additional browser boundary.
- Field allowlists, types, required fields, publication states, finite ordering numbers, URL protocols and input lengths are validated. Unsupported schema fields are rejected. Normal React escaping is retained; no HTML injection renderer was added.
- Uploads require matching extension, MIME and signature, are limited to 5 MB, and use UUID filenames with exclusive creation. Existing files are not overwritten. This is format/signature validation, not malware scanning or a complete file decoder.
- Responses include no-sniff, frame-denial and referrer-policy headers on matched admin/API paths, plus no-store cache policy. Sensitive data is omitted from public HTML and API responses.
- Login and contact have best-effort per-process limits. These are not a substitute for a durable shared limiter, trusted proxy configuration or edge-level protection in a multi-instance deployment.
- Logout clears the browser cookie. Stateless JWTs are not centrally revoked; a stolen token can remain valid until expiry or signing-secret rotation. A revocation store would require further approved storage work.

## Before and after

| Area | Before | After |
| --- | --- | --- |
| Presentation | Cyan/dark glass styling | Warm editorial light default and optional dark mode |
| Admin access | Unprotected page layout and messages API | Server-side page guard and authorized management APIs |
| Editing | Repeated forms with incomplete field coverage | Shared complete editors on existing routes |
| Publication | Drafts leaked through individual public endpoints | Consistent public filtering in API and rendered portfolio |
| Asset handling | Client-only image checks | Server-validated images/PDFs, previews and unique filenames |
| Navigation | Hardcoded base paths and incomplete modal interaction | Build-aware paths, keyboard dialogs, tabs and mobile sidebar |
| Storage | Direct JSON writes | Same schema/storage with atomic file replacement; durable-hosting constraints explicitly retained |

## Testing results

### Automated checks

- `npx tsc --noEmit`: passed.
- `npm run build`: passed, with all existing pages and API routes compiled. A sandboxed attempt initially failed with a filesystem EPERM; an authorized rerun outside the sandbox succeeded. An initial sandboxed build also reported a Google Fonts stylesheet download warning; system font fallbacks remain available.
- `npm run lint -- --no-cache`: attempted, but could not complete because the repository has neither ESLint configuration nor ESLint dependencies. Next displayed its interactive setup prompt. No lint pass is claimed, and no dependencies were installed merely to configure it.
- `git diff --check`: passed; Git only printed CRLF normalization warnings.
- `node scripts/admin-smoke.cjs --port=3148`: **155 checks passed** against a temporary copied application/database with generated, process-only test credentials. Tests never target production or write the workspace database.

The integration suite covers:

- Unauthorized POST/PUT/DELETE for every collection, profile/social writes, messages GET/PATCH/DELETE, uploads and ordering.
- Unauthenticated dashboard redirect and authenticated access to the overview and all ten existing management routes.
- Correct/incorrect login, HTTP-only same-site cookie, session checks, expired/forged JWT rejection, logout and login throttling.
- Required-field, unsafe URL, unsupported field and cross-site write rejection.
- Add/edit/publication for seven collections, draft exclusion, unpublish/republish, and inclusion/exclusion in the actual public page HTML.
- Project/certificate/achievement reordering and persisted order.
- Profile/social updates, including learning topics, and resume path support.
- PNG/JPEG/WebP/PDF upload acceptance, invalid signature/SVG/oversized rejection, public file access, and files surviving restart.
- Contact validation, saved messages, dashboard retrieval, read-status change and deletion.
- Content surviving logout and a stopped/restarted Next server, followed by deletion of only test-created records in the disposable copy.
- The workspace database SHA-256 remaining unchanged.

### Browser checks

Using the in-app browser against the disposable server:

- Checked layout at **390, 768, 1024 and 1440 pixels**. Hydrated DOM measurements found no horizontal overflow. Also checked 1280 pixels after hydration.
- Opened mobile navigation, followed Projects, opened an existing case study and verified original case-study details.
- Opened the IBM certificate, toggled zoom, checked the control change and closed with Escape.
- Opened gallery and advanced from photograph 1 to photograph 2; captions and counter updated.
- Opened Recruiter Mode and checked its technical-skills content.
- Switched to Experience in the resume tab panel and checked existing role/responsibility content.
- Switched theme, reloaded, and verified the saved dark preference after hydration, then returned to light.
- Opened a protected dashboard URL without a browser session and observed the login screen.
- No broken loaded images were found in the sampled page; sampled browser error/warning logs were empty. Every database-mapped local image path was also checked on disk.
- Temporary viewport overrides were reset after review.

Limits of these checks: authenticated browser form editing and upload selection were not manually exercised; their underlying endpoints and authorized page rendering were tested by the integration suite. Physical touch swipe, clipboard permission variants, certificate full-screen behavior across browsers, and actual resume download UX still need device/browser acceptance checks. No Safari/Firefox or real-device certification, full WCAG audit, production network-link audit, load test or Lighthouse score is claimed. Browser observations preceded the final small dialog/image-loading/contrast polish; final code was type-checked and built.

## Modified and added files

| Files | Reason |
| --- | --- |
| `app/admin/dashboard/{about,achievements,certificates,education,experience,gallery,projects,skills,socials}/page.tsx` | Existing routes delegate to the shared editor, retaining paths and fields |
| `app/admin/dashboard/layout.tsx` (added) | Server-side authentication guard |
| `app/admin/dashboard/page.tsx` | Live count overview, preserved public/view navigation and dynamic owner name |
| `app/admin/dashboard/messages/page.tsx` | Base-path-safe API calls, confirmed writes and errors |
| `app/admin/login/page.tsx` | Base-path-safe login/navigation and accessible controls |
| `app/api/admin/login/route.ts` | Fail-closed configuration, throttling and production cookie security |
| `app/api/admin/messages/route.ts` | Authorization and message update validation |
| `app/api/admin/reorder/route.ts` (added) | Authorized, validated ordering without new schema fields |
| `app/api/contact/route.ts` | Validation and contact throttling |
| `app/api/portfolio/{about,achievements,certificates,education,experience,gallery,projects,skills,socials}/route.ts` | Shared authorized CRUD, field validation and public filtering |
| `app/api/portfolio/route.ts` | Explicit public-data allowlist |
| `app/api/upload/route.ts` | Size/signature/type validation and non-overwriting file names |
| `app/globals.css`, `tailwind.config.js` | Shared editorial light/dark palette, responsive styles, focus and reduced-motion rules |
| `app/layout.tsx`, `app/page.tsx` | Light default, skip link, public filtering and feature composition |
| `components/Hero.tsx` | Original editorial hero, dynamic profile/title and corrected resume path |
| `components/Navbar.tsx` | Saved theme toggle and expanded mobile menu state |
| `components/Projects.tsx` | Technology filters and shared accessible case-study dialog |
| `components/Certificates.tsx` | Category filters, keyboard preview, PDF support, zoom/full-screen/verification controls |
| `components/Gallery.tsx` | Dynamic categories, masonry, keyboard controls, native dialog and swipe handlers |
| `components/Skills.tsx` | Pressed-state accessibility for filters |
| `components/Contact.tsx` | Single submit request, honest success messaging, associated labels and input limits |
| `components/Footer.tsx`, `components/ViewTracker.tsx` | Correct admin link and theme-aware view indicator |
| `components/admin/Sidebar.tsx` | Responsive existing navigation, active state and robust logout |
| `components/admin/ImageUploader.tsx` | Image/PDF selection, preview, path entry and pending-upload reporting |
| `components/admin/DeleteModal.tsx` | Focus-managed confirmation dialog |
| `components/admin/ContentManager.tsx` (added) | Shared editor/search/filter/preview/publication/ordering UI |
| `components/admin/LiveOverview.tsx` (added) | Periodically refreshed existing backend counts |
| `components/{AnimatedCount,Modal,PortfolioExtras,ResumeTabs}.tsx` (added) | Counts, reusable native dialog, recruiter/journey/learning/progress/copy-email, and resume tabs |
| `lib/api.ts` | Unified build-aware URL helpers |
| `lib/auth.ts` | Preserve JWT mechanism while removing hardcoded bypasses |
| `lib/db.ts` | Atomic JSON saves, same schema/path |
| `lib/{content,content-api,public-data,rate-limit,upload-validation}.ts` (added) | Shared field definitions, validation, API behavior, public filtering and security utilities |
| `middleware.ts` (added) | Cross-site mutation checks and response headers |
| `scripts/admin-smoke.cjs` (added) | Reproducible isolated integration checks |
| `PORTFOLIO_REDESIGN_AUDIT.md` (added) | This report |

## Remaining limitations requiring approved structural work or owner input

1. **Vercel persistence is not solved by filesystem writes.** The current backend works with a persistent writable local/single-server disk. Vercel's application filesystem is not durable writable content storage. This implementation does not claim that production admin writes/uploads on Vercel survive redeployment or instance replacement; they may fail outright. Dynamic reads reflect successful saved edits on the next page request without source edits or redeployment on the supported persistent-disk host. An already-open visitor page is not pushed updates automatically.
2. The unchanged schema supports one image per project/achievement, one certificate image/PDF, topic names without learning-progress values, and no draft fields for education/experience/profile/socials. No sidecar database or localStorage workaround was introduced. Adding those features requires explicit schema approval, which the user declined for this task.
3. `cert-2` (Digital Application Fundamentals) currently points to the IBM certificate image; `cert-3` (GENOS) points to the SPECIANCIENS award photograph. Matching certificate assets are absent from the available files. Other existing project/achievement mappings also reuse event photos. No substitute credential image was invented and no original mapping was silently changed. Upload the correct files through the existing editor when available.
4. Admin access now requires valid server-side `ADMIN_PASSWORD` and a `JWT_SECRET` of at least 32 characters. No `.env` files or deployment settings were changed. If the previous installation relied on insecure fallback values, its administrator must configure/rotate these values before signing in.
5. Atomic replacement protects against partial writes but is not a distributed transaction/lock system. Multiple Node instances, multiple independent writers or ephemeral storage need a durable transactional backend. Backups and recovery for intentional record deletion are still hosting responsibilities; no trash/soft-delete schema was added.
6. Uploaded files remain in storage when a record is deleted or its file association is removed. This avoids deleting shared/existing media; automatic orphan cleanup is not implemented.
7. The contact backend stores messages; it has no email delivery integration. The page-view counter remains a best-effort session-based counter and should not be described as unique visitor analytics.
8. The exact current third-party links, issuers and authenticity of certificate content were not independently verified. Source content was preserved.

## Durable storage plan — planning approval only

The following proposal is review material, not an implemented migration:

1. Select durable JSON/document storage with transactional updates (or an approved database representation retaining the current content fields) and object storage for images/PDFs. Confirm provider, account, region, access rules, cost and backup policy with the owner.
2. Keep the existing route URLs and frontend data shapes. Place a small repository/storage adapter behind `lib/db.ts`; asynchronous backend calls would require adapting the present synchronous callers. Retain an optional local filesystem implementation for development.
3. Import a verified copy of the current JSON and upload assets without overwriting the originals. Compare record IDs, values, counts and file hashes. Keep a rollback copy.
4. Store public assets behind safe generated object keys. Authorize upload writes on the server; keep provider credentials entirely server-side. Map existing asset URLs compatibly or explicitly approve a URL migration plan.
5. Add shared rate limiting and, if approved, session revocation. Keep draft filtering and authorization at the API boundary.
6. Run the isolated CRUD/upload/publication/unauthorized/persistence suite against a staging instance, including concurrent updates and restart/redeployment tests. Obtain approval for concrete migration/configuration changes before executing them, and deployment approval separately.

No provider was connected, no credentials were requested, no schema or environment was changed, and nothing was deployed.

## Follow-up: public redesign verification and interaction fixes

Date: 16 December 2026. This section is appended to preserve the preceding audit and its historical test results.

The subsequently attached request repeats the public portfolio redesign brief and prohibits additional admin/authentication/backend changes. The previously authorized dashboard work was retained as the starting state. This follow-up changes no admin routes, API handlers, authentication, database code, stored records, schema, dependencies, environment variables or deployment configuration.

### Findings and implementation plan

Inspection found that `.reveal-ready` started its animation immediately, before the intersection observer added `revealed`; the observer therefore did not actually control entrance timing. Navigation also had no current-section indicator, and the gallery used the regular constrained dialog rather than a viewport-filling lightbox.

The plan was to correct these public interactions, keep content visible if animation is unavailable, verify filtered cards and responsive behavior in an isolated copied app, and append evidence here. The Perez reference subsequently loaded successfully in the in-app browser. Its oversized typography, warm background, asymmetric image composition and tabbed resume were reviewed visually. No reference source code or assets were copied, and no commercial features were imported.

### Changes in this follow-up

| File | Change |
| --- | --- |
| `components/Navbar.tsx` | Current-section detection, `aria-current`, animated navigation indicator, Escape-to-close mobile menu with focus restoration, named navigation landmarks and associated menu controls |
| `components/PortfolioExtras.tsx` | Reveal animations now start on intersection; staggered cards are registered after filtering; resize updates scroll progress; mutation observation ignores text-only counter updates |
| `app/globals.css` | Intersection-dependent section/card animations, staggered hero text, public navigation underline and full-viewport gallery styling; existing reduced-motion override retained |
| `components/Modal.tsx` | Optional full-screen presentation prop; defaults preserve existing dialog behavior, including admin confirmations/previews |
| `components/Gallery.tsx` | Enables viewport-filling presentation for the gallery only |
| `PORTFOLIO_REDESIGN_AUDIT.md` | Appends this follow-up without replacing the earlier report |

Animations never require hiding offscreen content. Without JavaScript/IntersectionObserver animation, the server-rendered content remains visible. Existing keyboard controls, filters, original data and section anchors remain intact. No parallax dependency or continuously running animation loop was added.

### Verification performed

- `npx tsc --noEmit`: passed.
- `npm run build`: passed after an authorized rerun outside the sandbox; the sandboxed attempt could not create Next build-output directories. The successful build compiled the existing routes; public page first-load JavaScript is approximately 113 kB.
- `git diff --check`: passed, with only line-ending normalization notices.
- The existing lint setup limitation documented above remains unchanged. The previous 155-check integration result remains historical; that full suite was not rerun for these frontend-only changes.
- An isolated temporary application copy was used at localhost port 3150. All contact submissions and page-view writes during this review went to its copied database, never the workspace database or production.
- Before scrolling to Gallery, its section had not received `revealed`; after navigating to Projects, the Projects section had received it. This verifies that intersection now controls reveal activation.
- Project technology filtering to PHP Platform Integrations showed SA // BASECAMP, with its original case-study content available in the dialog. Skill filtering to Programming showed Python and SQL. Certificate filtering to AI / ML showed Introduction to Generative AI, and Zoom changed to Fit Certificate.
- The gallery dialog measured the full 1440-by-900 viewport, within subpixel rounding. ArrowRight changed the photograph and caption to the next item; Escape closed it and restored focus to the originating gallery card. Navigation indicated Gallery as the current location.
- At mobile width, the menu's expanded state changed on open, Escape closed it, and following Contact reached the existing form.
- Submitted a clearly labeled verification message in the isolated copy through the browser. The UI progressed through Sending to Thank You with the saved-message confirmation. Reading the disposable JSON confirmed exactly one matching saved verification record.
- Recruiter Mode displayed existing data. The Experience navigation opened the existing role/responsibility panel. Home-key navigation on the resume tabs selected Education.
- Dark theme survived reload after hydration. Copy Email wrote the correct existing address and displayed feedback. The pre-test clipboard state was restored afterward.
- Rechecked widths 390, 768, 1024 and 1440 pixels: no document horizontal overflow and no broken loaded images were detected. Sampled browser error/warning logs were empty. Temporary viewport overrides were reset.

The combined SHA-256 of existing admin route files, API files, `lib/auth.ts`, `lib/db.ts` and `middleware.ts` is unchanged across this follow-up: `c969126eb131f71e228a6f6a13cfac1f08a2c7da54fac1d76409a53f5693be73`. The workspace database remains byte-for-byte unchanged with the SHA-256 recorded at the start of this report. The optional shared-dialog prop defaults to the existing behavior for admin callers.

Remaining limitations from the earlier report still apply, including unavailable matching certificate assets, durable Vercel storage, missing lint configuration, physical-device/touch validation and cross-browser full-screen acceptance testing. This follow-up does not claim those limitations are resolved. Nothing was deployed.

## Section 12: education details and year-wise academic progress

Date: 16 December 2026. This entry is appended without replacing the preceding audit. This request explicitly authorizes updating the existing B.Tech record and its Admin Dashboard editing controls. Earlier statements that the database was byte-for-byte unchanged describe the earlier task stages; the requested education record is now intentionally updated.

### Saved academic information

The existing record `edu-1` now contains:

| Detail | Value |
| --- | --- |
| Institution | St. Peter’s Engineering College (Autonomous), Hyderabad |
| Degree | Bachelor of Technology (B.Tech) |
| Branch | Computer Science and Engineering (CSE) |
| Academic duration | 2025–2029 (Expected) |
| First year | Completed; CGPA 9.48/10 |
| Second year | Currently pursuing |
| Current academic status | Currently pursuing B.Tech 2nd Year |

The original B.Tech academic description is retained. Intermediate at SR Junior College (98.8%), SSC at Bhairava Vidya Bhavan High School (9.2 CGPA), their dates and descriptions, and every non-education record remain unchanged. The education record IDs, order values, number of records, property names and property types are preserved. No schema migration, API contract change, authentication change, environment edit or deployment was performed.

### UI and Admin Dashboard

- The Education section now uses an ordered vertical journey with connected milestones and responsive cards.
- A dedicated academic performance card prominently displays **9.48/10**, labeled First year CGPA and Year 1 completed.
- The current academic status is displayed alongside the degree and branch. An expandable, keyboard-operable year-wise timeline shows Year 1 as Completed and Year 2 as Currently pursuing. No second-year CGPA is invented.
- Prior qualifications still display their original grades and academic details. The existing resume tabs and `#education` navigation continue to work.
- Recruiter Mode shows the updated degree, institution, expected duration, actual CGPA and current status in readable form.
- In **Admin Dashboard → Education → Edit**, administrators can edit the institution, degree, branch/specialization, duration, academic details and current status. The new year-wise controls allow adding/removing a year result, choosing Completed/Currently pursuing/Upcoming, and entering CGPA out of 10. CGPA input has browser bounds 0–10 and step 0.01; empty results remain optional.
- Year-wise progress is stored as readable lines in the **existing `grade` string** (for example, `Year 1: Completed; CGPA: 9.48/10`). Academic status is a readable `Current status:` line in the **existing `description` string**. Legacy grade text is preserved and remains editable. No new database field, sidecar store or localStorage content storage was added.
- The public card and timeline parse the saved fields on render, so future Admin saves do not require source edits. As previously documented, reliable runtime persistence still requires a persistent writable host; the unresolved Vercel filesystem limitation is unchanged.

### Files changed in Section 12

| File | Reason |
| --- | --- |
| `data/db.json` | Updates only the authorized existing B.Tech record; preserves all other records and the existing structure |
| `lib/education.ts` (added) | Shared parsing/formatting of existing grade/description text, with legacy text preservation |
| `components/Education.tsx` | Academic performance card, current status, education journey and expandable year milestones |
| `components/admin/EducationFields.tsx` (added) | Labeled year-wise CGPA/status and academic-detail controls using the existing storage fields |
| `components/admin/ContentManager.tsx` | Uses the new controls only for education grade/description fields; existing CRUD and other section editors retained |
| `components/PortfolioExtras.tsx` | Formats updated academic information in Recruiter Mode |
| `app/globals.css` | Responsive education timeline, status markers and CGPA card styles |
| `scripts/admin-smoke.cjs` | Adds education parsing, legacy preservation, editor rendering and dynamic-save integration checks |
| `PORTFOLIO_REDESIGN_AUDIT.md` | Appends this entry |

### Testing and preservation evidence

- `npx tsc --noEmit`: passed.
- `npm run build`: passed. Next reported an external Google Fonts stylesheet download warning; system font fallback remains available.
- `node scripts/admin-smoke.cjs --port=3148 --keep-alive`: **174 checks passed**, including the existing security/CRUD/upload/publication/restart checks and 19 additional education checks. The dependency junction required an authorized run outside the sandbox. All integration mutations took place in a disposable copy.
- New checks cover the requested first-year result/current-year state, expected duration/institution, text round-trips, legacy grades, retaining typed spaces, labeled admin fields and CGPA input bounds, public rendering, and editing a disposable year-wise CGPA/current-status record through the existing API. The saved changes appeared in public HTML and persisted through the API; the education test record survived application restart.
- Browser review verified the actual updated institution, degree, branch, expected duration, **9.48/10** card, both year states and retained earlier qualifications. The year-wise panel collapsed by click and expanded with Enter. Mobile, tablet and desktop sizes were inspected; settled document measurements showed no horizontal overflow. Sampled browser error/warning logs were empty, and viewport overrides were reset.
- Data comparisons against the pre-update database verified that all non-education data and both other education records are equal, and that all education property sets are identical. Integration tests confirmed that the workspace database did not change during testing.
- Updated database SHA-256 after the requested `edu-1` edit: `bfa5710d932a8430e90f546beca85e081ab1a21a5006744b4239d789f8d6c865`.
- `git diff --check`: passed; only line-ending normalization notices were printed.

The new Admin fields were validated through component rendering, the production build and authenticated API persistence tests; a manual authenticated browser form-edit sequence was not performed. The existing lint-configuration limitation remains. No production deployment or resume-PDF modification was requested or performed.

## Local runtime and complete feature check — 17 December 2026

### Reported failure and fixes

The supplied screenshot showed the existing PHP gateway returning **502 Bad Gateway** because Next.js was not available on port 3000. Earlier disposable preview servers had been stopped after testing; Apache cannot run Next.js itself.

- Added `scripts/start-local.cjs` and used it to start the existing Next.js application on `127.0.0.1:3000` as a hidden, detached process. The actual site at **http://localhost/portfolio/** now returns 200 and renders the portfolio through Apache. The process remains running after its launcher exits.
- The launcher checks whether port 3000 already serves the portfolio and avoids duplicate starts. It writes diagnostic logs under the operating-system temporary directory, does not set credentials and installs no Windows startup task/service. After restarting Windows or stopping Node, run `node scripts/start-local.cjs` from the portfolio directory, with XAMPP Apache running. `npm run dev` remains available for foreground development.
- Updated `index.php` to connect to IPv4 loopback explicitly, preserve the browser-facing Host header, forward PATCH and other request methods with their bodies, apply connection/request timeouts, preserve session-cookie response headers, and handle final response headers after interim HTTP responses.
- The old proxy omitted Host when forwarding. Browser-origin checks could therefore compare `http://localhost` with the internal Node host and reject valid requests. Verified after the fix: same-origin invalid contact data reaches validation (400), while a cross-site mutation still returns 403.
- PHP consumes multipart POST bodies before the proxy executes. The proxy now reconstructs the uploaded file from PHP's temporary upload using `CURLFile`, allowing cURL to generate the correct boundary and content length. This preserves server-side upload validation and fixes uploads through Apache.
- Confirmed a serious Apache-specific exposure: direct requests to `data/db.json`, `.git/config` and `lib/auth.ts` returned 200 even though Next's public API was filtered. Prepared `scripts/apache-access-protection.patch`; the user explicitly approved applying it to `.htaccess`. The active rules now deny dotfiles, private source/storage directories and direct source/config file access, and disable directory listings. Actual Apache checks return 403 for the database, Git metadata, auth source, package manifest and launcher source. Portfolio routes and the resume still return 200.
- Browser inspection confirmed animated statistics used 13 px numerals because the label selector also matched the numeral's nested span. Scoped the label rule to direct child spans; numerals now inherit the intended 48 px size while labels remain 13 px.
- Fixed the view tracker to start only one request during React Strict Mode's effect replay, handle denied sessionStorage access safely, and mark the session only after a successful response. A fresh browser tab increased the actual count from 8 to 9; reloading the existing session left it at 9.
- Back to Top now respects reduced-motion preferences when choosing its JavaScript scroll behavior.

### Environment decision and remaining prerequisites

The local environment has no configured `ADMIN_PASSWORD` or `JWT_SECRET`. The user explicitly chose **“Leave environment unchanged; I’ll configure it myself.”** No environment file, credential or signing secret was created, modified or exposed. The real login API correctly returns **503: Administrator login is not configured on this server**; protected message operations return 401 without a session.

The owner must supply the existing server-side `ADMIN_PASSWORD` and a `JWT_SECRET` of at least 32 characters before real administrator login can work. The authenticated CRUD/upload/dashboard tests below use generated credentials solely in disposable test processes; they do not establish that the unconfigured real instance can accept administrator login. Do not put these values in frontend code or send them through chat.

### Verification and results

- `C:\xampp\php\php.exe -l index.php`: passed.
- PHP upload/post limits were read, not changed: both 40 MB, above the application's 5 MB limit.
- `npx tsc --noEmit`: passed.
- `node scripts/admin-smoke.cjs --port=3148 --proxy --build`: **176 checks passed**. The suite now supports a copied PHP router in front of the copied Next server, supplies realistic same-origin headers, and builds the copied application before integration checks. All test writes and generated authentication secrets remain in the disposable copy.
- Coverage includes production build, authenticated access to every management page, invalid/forged/expired session rejection, private API protection, all seven collection CRUD flows, profile/social updates, education/year-wise result updates, publish/unpublish, public HTML reflection, ordering, PNG/JPEG/WebP/PDF uploads, invalid/oversized upload rejection, file retrieval, contact persistence, message read-status PATCH/deletion, logout, restart persistence and login throttling. In particular, PATCH and multipart operations pass through the PHP proxy rather than bypassing it.
- The initial proxy run passed its operational checks but failed its old final byte-hash assertion because the parallel real browser check legitimately incremented the real view counter. The rerun verifies exact portfolio-content equality separately from monotonic analytics, and all 176 checks pass. Test operations did not write fixture records into the real database. Comparisons confirm all non-education/non-analytics data still matches the original database; earlier qualifications remain unchanged, and the only education difference is the previously authorized Section 12 edit.
- Real Apache HTTP checks confirmed portfolio/public API 200, admin redirect 307 to login, protected messages 401, unconfigured login 503, private-file requests 403, PDF resume 200 and valid-origin contact validation 400. A third-party origin returns 403.
- Browser checks used the actual **http://localhost/portfolio/** path: mobile navigation, project and skill filters, original project case study, certificate zoom, gallery next/close, Recruiter Mode with the updated education result, resume keyboard tabs and theme persistence passed. The native resume Download control produced an actual browser download. Sampled console error/warning logs were empty; no broken loaded images were found. Temporary viewport overrides were reset.
- Re-running `node scripts/start-local.cjs` reported that the portfolio was already running, without launching a duplicate. The real detached server was left running; disposable test servers exited after the suite.
- `git diff --check`: passed with line-ending notices only. Lint remains unconfigured, as documented earlier.

### External links and limits of completion

Read-only live requests on 17 December returned 200 for the [AI Life Decision Simulator](https://student-career-app.netlify.app/) and the existing [GitHub repository](https://github.com/anushkatatapudi-T/Python-practice-questions). The existing [SA // BASECAMP demo](https://cgp.specanciens.com/) failed the external TLS handshake (`ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR`); its availability could not be certified. No certificate checks were bypassed, link was downgraded to HTTP, or replacement URL invented. The site owner of that external service must resolve its TLS issue or provide the correct replacement URL.

The previously documented missing matching certificate images and Vercel durable-storage limitation also remain. Therefore this audit does **not** claim every end-to-end feature is available on the unconfigured real instance: administrator login needs the owner's environment configuration, one external demo failed TLS verification, and two credential image mappings still need the correct original assets.

### Files changed in this runtime check

| File | Reason |
| --- | --- |
| `index.php` | IPv4 upstream, Host preservation, full method/body forwarding, multipart reconstruction, response headers, timeouts and current local-start instructions |
| `.htaccess` | User-approved denial of private files/directories and directory listings, retaining existing public routing |
| `scripts/start-local.cjs` (added) | Repeatable hidden local startup, readiness checks, duplicate-process avoidance and diagnostic logs |
| `scripts/apache-access-protection.patch` (added) | Concrete access-rules proposal reviewed and approved before activation |
| `scripts/admin-smoke.cjs` | PHP-proxy/build test mode, realistic browser origins and content-preservation checks that distinguish natural analytics changes |
| `components/ViewTracker.tsx` | Prevent duplicate development-session counts and safely handle storage/request failures |
| `app/globals.css` | Correct numeric statistics typography |
| `components/Footer.tsx` | Reduced-motion-compatible Back to Top |
| `data/db.json` | Only normal browser-view analytics increments during real-site verification; no content or message test fixtures added |
| `PORTFOLIO_REDESIGN_AUDIT.md` | Appended this runtime check and remaining prerequisites |

No database schema, actual credentials, environment variables, package dependencies, global Apache settings or production deployment were changed. Only the project-level Apache access rules were changed, with explicit approval.

### Admin configuration completed — 17 December 2026

The user subsequently explicitly authorized setting the local administrator password. Configured it in the ignored server-only `.env.local` file and generated a cryptographically random signing key because none was configured. Credential values are deliberately omitted from this report and were not added to frontend code. This later authorization supersedes the earlier decision to leave the environment unchanged.

## Admin publication verification and original graphics — 18 December 2026

Completed the requested admin/public integration pass and original vector artwork. The work began on 17 December and resumed after the browser upload check was interrupted. No schema, dependencies, credentials or deployment settings were changed in this pass.

### Fixes and graphics

- Profile name updates now reach navigation and footer as well as the hero. Footer title and copyright use saved profile data. The previously unused career-goal field is now visible in About.
- Added `PublicContentSync`: successful content saves and reordering send only an `updated` signal through BroadcastChannel. Open same-origin public tabs refresh their server-rendered data; focus/visibility refresh provides a fallback. No credential or content data is sent through the channel. Contact messages and view-count requests do not trigger this signal.
- Added original SVG orbital lettering/code artwork beside the unchanged portrait and an interactive neural-network illustration in Currently Learning. Selecting an actual saved learning topic changes the highlighted connections and focus label. No proficiency figures, achievements or fake portfolio content were introduced.
- Artwork animations pause outside the viewport and respect the existing reduced-motion rules. SVG decoration is hidden from assistive technology; topic controls are keyboard-operable buttons with pressed state and focus feedback. No animation or image-generation dependency was installed.

### Verification

- Expanded PHP-proxy integration suite: **184 checks passed**, including an isolated production build, every existing collection CRUD/publication flow, uploads, security, ordering, messages, education results and restart persistence. New checks explicitly verify profile text, career goal, learning topics, social links, navigation/footer name and saved uploaded profile/project images and resume in public HTML.
- Type-check passed. The real configured login and all management screens were inspected in the browser: projects, skills, certificates, achievements, gallery, education, experience, profile/learning, socials and messages. Saved education CGPA loaded correctly; no screen error notices were observed. Logout eventually returned to the login screen.
- Browser mutation checks used a disposable copied app/database on ports 3148/3149. Created a named test project as a draft, verified it was absent publicly, edited it to Published, and observed it appear in an already-open public tab **without manually reloading**. Search reduced the admin list to that record; preview opened; deletion showed confirmation and was cancelled. The test fixture stayed only in the disposable copy.
- The file-chooser browser upload attempt was interrupted; no successful browser file-selection claim is made. Image/PDF upload, saving uploaded URLs and public rendering were verified by the authenticated integration suite through PHP. Destructive browser confirmation was not submitted; deletion was exercised by the automated test suite on its own test records.
- Artwork topic selection changed the focus label and active connections. Desktop layout and 390 px mobile layout were inspected; the mobile illustration fitted the viewport without horizontal overflow. Sampled console logs were empty. Reduced-motion behavior is implemented by CSS; no full physical-device/accessibility certification is claimed.
- Automated preservation checks confirmed portfolio content was unchanged during integration tests, apart from normal view analytics. Existing owner content was not replaced with fixture content. No production deployment was performed.

### Files in this pass

`components/LearningGraphic.tsx` (new original SVG artwork/interaction); `components/Hero.tsx` and `components/PortfolioExtras.tsx` (art integration); `app/globals.css` (responsive vector styling/animations); `components/Navbar.tsx`, `components/Footer.tsx`, `components/About.tsx` and `app/page.tsx` (complete profile integration); `components/PublicContentSync.tsx` (new open-tab refresh); `lib/api.ts` (successful-save notification); `scripts/admin-smoke.cjs` (expanded publication assertions and disposable browser-review modes); and this appended audit entry.

The existing missing matching certificate assets, external BASECAMP TLS issue, unconfigured lint tooling and durable Vercel-storage limitation remain as documented earlier. This pass verifies supported functionality rather than claiming those external/hosting limitations were resolved.

### Recurring local 502 recovery — 18 December 2026

The local Node process again became unavailable between visits. Logs did not establish an application crash cause; earlier successful starts alone were insufficient to guarantee the server remained running. Added a Windows/loopback-only recovery branch in `index.php`: on a refused upstream connection, it launches the existing local starter without shell interpolation, serializes startup with a file lock, and retries the original connection. `scripts/start-local.cjs --launch-only` supports this nonblocking launch. No Windows service/startup task, environment setting or credential was changed. Apache must still be running; this is local development recovery, not a production process supervisor.

PHP syntax and Node script syntax checks passed. After the offline condition, a request through actual Apache returned 200 with the new learning graphic present. Opened the actual portfolio visibly in the in-app browser, selected Artificial Intelligence, observed the focus label update, and retained the tab for the user's review. Sampled browser error/warning logs were empty. The initial standalone readiness attempt timed out; subsequent gateway recovery and browser loading succeeded. No guarantee of a flawless site or resolution of the earlier external/hosting limitations is implied.

Verified through the actual Apache URL: login 200, authenticated session check 200, dashboard 200, logout 200, anonymous access 401, and direct HTTP access to `.env.local` 403. The running development server picked up the local configuration. The earlier missing-configuration login limitation is now resolved for this local instance; production configuration and deployment remain unchanged.

## Visitor analytics — approved additive fields, 18 December 2026

The user explicitly approved adding visitor analytics fields while preserving existing records. Added optional `views.visits` to the existing JSON model; it is populated only by future visits. Existing `views.count` and all other fields are preserved using a merged update. No historical visitor details are invented or backfilled, and no existing records are deleted. No credential, environment or deployment settings were changed.

### Functionality

- **Admin → Visitor Analytics**, also linked from the overview's Page Views card, shows historical total views, detailed recorded visits, matching visits, device breakdown and a paginated list (50 records/page).
- Each new detailed record contains server-generated UTC visit time, anonymous random event ID, inferred device/browser/OS, and approximate country/region when available. The dashboard explicitly displays times in Asia/Kolkata and provides 7/30/90-day/all-time and device filters. It refreshes every 15 seconds.
- Keeps the existing session-based view tracker. Visits are not unique people; self-visits, bots and spoofed user agents can affect results. Device/browser identification is heuristic. A browser session already counted before this feature will not create a new detailed event merely on refresh.
- Only Vercel platform geography is read when running on Vercel; local/custom-host client-supplied geography is ignored. Country and region codes only are retained. No external IP geolocation service, GPS request, raw IP, full user-agent string, visitor identity or persistent fingerprint is stored in analytics. Vercel header reference: https://vercel.com/docs/headers/request-headers.
- Localhost and unsupported hosts show **Location unavailable**, not a guessed location. VPN/proxy geography can differ from actual location. The existing Vercel filesystem-persistence limitation remains: durable production analytics on Vercel requires the previously discussed durable-storage migration.
- Do Not Track (`DNT: 1`) and Global Privacy Control (`Sec-GPC: 1`) suppress detailed records while retaining the pre-existing aggregate counter behavior. Added a short public disclosure in the footer. This is not a claim of legal/privacy certification for every deployment.
- Detailed analytics API requires the existing admin session and uses private/no-store caching. Public view responses retain their count-only shape; the aggregate public portfolio allowlist continues excluding all view records. Apache private-file denial remains in force.
- Records are appended without automatic deletion, consistent with the preservation requirement. The JSON file will grow over time; high-traffic/shared-instance production use needs a durable indexed store and an owner-approved retention policy. No claim of exact visitor counts, bot-proof tracking or historical reconstruction is made.

### Verification

- Type-check passed; isolated production build passed.
- Final PHP-proxy regression rerun passed **196 checks**, including analytics, existing admin operations, publication, uploads, restart persistence, and preservation of live portfolio records and the existing view count. Type-check and whitespace checks also passed. An earlier run detected a live content difference at its final preservation check; its cause was not established. No live records were reset or restored, and the subsequent diagnostic rerun passed the unchanged-record assertion.
- Targeted integration checks passed for authorization, counter preservation, append behavior, timestamp, Mobile/Safari/iOS detection, Edge detection, pagination/device filter, suppression of spoofed local geography, DNT/GPC, absence of raw IP/full agent, and exclusion from both public APIs. These checks operate on a disposable database copy.
- Actual local authenticated analytics API returned 200 with historical count 14 and detailed count 0, page returned 200 with the Visitor analytics heading, and unauthenticated analytics returned 401. These were read-only checks; no synthetic visitor was added to the real data.
- Existing lint-configuration limitation remains. The provider-geography production path was verified against documentation/code, not by deploying to Vercel. No browser/mobile physical-device certification is claimed in this pass.

### Files

`lib/analytics.ts` (new event model, coarse device/geography extraction and pagination); `lib/db.ts` (approved optional field); `app/api/portfolio/views/route.ts` (append details while preserving count and old fields); `app/api/admin/analytics/route.ts` (new protected API); `app/admin/dashboard/analytics/page.tsx` (new dashboard page); `components/admin/Sidebar.tsx` and `components/admin/LiveOverview.tsx` (navigation); `components/Footer.tsx` (disclosure); `scripts/admin-smoke.cjs` (analytics checks); and this report. No database reset, replacement, manual data-file rewrite or production deployment was performed.

### Live browser visit verification — 18 December 2026

At the user's request, opened the actual public portfolio in a fresh in-app browser tab. The actual dashboard changed from 14 historical views / 0 detailed visits to 15 / 1. Its new row displayed **18 Dec 2026, 1:48:46 pm IST**, **Desktop**, **Chrome**, **Windows**, and **Location unavailable** (expected for localhost). This confirms a real page visit reaches the persisted analytics and renders in the admin UI. The test visit was retained, rather than deleting or resetting analytics. The dashboard was left open for review. A further independently recorded Edge/Windows visit appeared during verification; it was preserved as well.

### GitHub review preparation — 18 December 2026

Prepared the latest source, public portfolio content/assets, tests and audit for a separate review branch, without deploying production. Local `.env.local` is ignored. The Git index uses a sanitized `data/db.json` seed containing the current portfolio content with an empty messages list and zeroed view analytics; private messages and visitor records are excluded from the new commit. The actual local database is preserved byte-for-byte during staging. This intentionally leaves a local database difference after committing. Repository copies need their own server-only admin configuration and durable production storage as described above.
