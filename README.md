# Syphotron

Responsive static landing page for syphotron.com, using the approved Ember orange-on-charcoal logo. Plain HTML and CSS; no installation, build dependencies, tracking, external fonts or backend.

## Cloudflare Pages deployment

1. In Cloudflare, open Workers & Pages and create a Pages project connected to this GitHub repository.
2. Production branch: main. Framework: None. Build command: exit 0. Build output directory: . (repository root).
3. Deploy and check the pages.dev address.
4. Open the project's Custom domains and add syphotron.com. Let Cloudflare complete the DNS setup. Check existing records before changing them.
5. Optionally add www.syphotron.com through the same flow, then create a redirect from www to the apex domain.

The repository does not automatically change DNS. Associate the domain with the Pages project before manually adding any CNAME.

Official docs:
- https://developers.cloudflare.com/pages/framework-guides/deploy-anything/
- https://developers.cloudflare.com/pages/configuration/custom-domains/

## Editing

Open index.html directly to preview. Edit copy in index.html and colors/layout in styles.css. The launch date is October 27, 2026. The logo is the approved generated raster artwork, framed with CSS for the header and symbol. Replace with production transparent/vector assets when available.

The page avoids unverified products, customer claims and nonfunctional signup forms. Add contact links when a working destination is confirmed.

All branding assets are supplied for Syphotron's use. No open-source license is granted.


## ARS beta signup

The unlisted form is at `/ars-beta/`. The Pages Function sends each signup to
`hello@syphotron.com`. No signup database is configured. To enable delivery,
set `RESEND_API_KEY` as an encrypted Cloudflare Pages secret and
`BETA_FROM_EMAIL` to a sender on a verified Resend domain. Use a send-only key.
Set these on Preview as well if testing a preview deployment, and redeploy after
changing runtime configuration.

Verify a test signup reaches the inbox before distributing the URL. The signup
link is unlisted but can be forwarded. Configure a Cloudflare rate-limit rule
for POST requests to `/ars-beta/submit` if publishing the form.
