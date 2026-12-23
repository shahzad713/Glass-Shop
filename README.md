# Labbyak Glass & Aluminium — Website

Marketing and lead-generation site for **Labbyak Glass & Aluminium**, a glass and
aluminium business in Tauheed Block, Bahria Town, Lahore.

- **Live:** https://www.labbyakglass.com
- **Stack:** Vite 6 · React 19 · TypeScript · Tailwind (PostCSS) · React Router v6
- **Prerender:** static SSG via `vite-react-ssg` (every route → static HTML with
  per-page title/meta/JSON-LD)
- **Hosting:** Vercel, with Node functions for enquiries and optional Google Maps reviews

## Run locally

**Prerequisites:** Node.js 24 (used for the build and native TypeScript contact tests).

```bash
npm ci
npm run dev
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Generate sitemap, then static prerender build |
| `npm run preview` | Serve the built site |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run audit:seo` | Validate built HTML, links, images, metadata, schema and sitemap; CSV to stdout |
| `npm run test:contact` | Offline contact API regression tests; no email sent |
| `npm run test:reviews` | Check the Google Places adapter with offline fixtures |
| `npm run test:browser` | Check navigation, attribution and forms in Chromium |

## Configuration

All editable business facts live in `config/` (single source of truth) — never
hardcode them in components:

- `config/business.ts` — name, phone, address, maps, social
- `config/site.ts` — canonical URL, SEO defaults, link helpers
- `config/servicePages.ts`, `config/faqs.ts`, `config/areas.ts`, etc.
- `data.ts` — services, projects, team, products
- `config/googleMaps.js` — verified Place ID and Maps links for one physical shop
- `config/areas.ts` — approved locations and a separate list of visit requests
- `config/quotation.js` — paths, service labels and house fields shared across layers

### Browser checks

Run the production build first. Install the matching Chromium shell with
`npx playwright install chromium --only-shell`. Run `npm run test:browser`
to check the static site using Vite in multi-page mode. With `CHECK_PRODUCTION=1`
the same suite checks the canonical host. Playwright intercepts contact POSTs
and blocks third-party requests in both modes. The API tests separately mock
the email provider. Neither suite confirms delivery to the inbox.

### Optional enquiry analytics

Tracking is off by default. No tag, cookies, automatic outbound tracking or form
capture are installed. To enable approved measurement, supply a first-party
`window.labbyakAnalytics` adapter during app startup with a synchronous
`hasConsent()` returning true only while measurement consent is active and
a `track(event)` function. Forward only the named fields in
`components/enquiryEvents.ts`. Disable provider auto-capture of URLs, referrers,
link text, form values and destinations. Do not register additional click or
submit listeners. Count calls and WhatsApp clicks as intent. Only confirmed
email acceptance triggers `generate_lead`. Qualification is recorded separately.

Use the following website URL on the Google Business Profile after owner approval.

```text
https://www.labbyakglass.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp
```

With consent active on arrival the adapter emits `gbp_visit` once and keeps a
`source=gbp` flag for client-side navigation in the same page session. It
uses no storage. Without the adapter, after a fresh load without the tag or
when consent is unavailable, attribution is unavailable. The adapter checks
consent before each event. Click events include `click_maps`, `click_directions`,
`click_google_profile`, `click_read_reviews`, `click_write_review`, `click_call`
and `click_whatsapp`. A review link click does not establish that a review
was posted. `quote_start` and `quote_error` are separate from `generate_lead`.
Project type and optional size band describe the enquiry at submission.
Record verified contact, serviceability, qualification and actual calls privately.

## Optional live Google Maps reviews

The Google Maps, directions, read and write links work without a key.
Use a dedicated server credential with billing and Places API (New) enabled.
Restrict the credential to that API. Use a request quota and billing alerts.
Add `GOOGLE_PLACES_API_KEY` to the Vercel Production environment, then redeploy.
Never use a VITE-prefixed variable. The key goes only to Google in a request
header. The same-origin GET endpoint `/api/google-reviews` returns 204 if
unconfigured. A per-instance burst guard supplements the provider quota.
Plain Vite preview does not serve the functions.

The homepage requests Place Details when its reviews section becomes visible.
It uses id, rating, userRatingCount, reviews and attributions. Each request
can incur a charge. No reviews or ratings are cached, sorted by score, added
to structured data or baked into HTML. When verifying the configured service,
check the same-origin response in the network tab, confirm the listing,
provider and author credits, and compare the visible rating against Maps.
Removing the key and redeploying restores links only.

See [Places field selection](https://developers.google.com/maps/documentation/places/web-service/place-details)
and [attribution requirements](https://developers.google.com/maps/documentation/places/web-service/policies).

## Environment variables

Copy `.env.example` and set values locally in `.env.local`; on Vercel set them
under **Project Settings → Environment Variables**.

- `RESEND_API_KEY` — **server-side only**, no `VITE_` prefix (contact email).
- `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` — contact-form addresses.
Canonical production origin is configured in `config/site.ts`; `VITE_SITE_URL` is not read by the app.

**Never commit real secrets.** Server secrets must not use the `VITE_` prefix
(that bundles them into the browser).

## Earlier local reports

These internal reports stay local and are excluded from the public repository.

- `SEO-AUDIT.md` - findings, live observations and official sources
- `SEO-KEYWORD-MAP.md` - existing-page search intents
- `SEO-IMPLEMENTATION-REPORT.md` - changes and validation
- `SEARCH-CONSOLE-ACTION-PLAN.md` - decisions for historical exclusions

## Earlier documentation

- `FINAL_SEO_AUDIT.md` — full audit report
- `SEO_FIX_LOG.md` — fixes applied
- `OWNER_ACTIONS.md` — steps only the owner can do (email, GBP, Search Console)
- `SEARCH_CONSOLE_SUBMISSION.md`, `LOCAL_SEO_AUDIT.md`, and the GBP / citation /
  content plans
