# OUT CHECK UI Prototype

This is a deployable static front-end prototype for improving the OUT CHECK report flow.

It is based on the user feedback that the current experience feels too much like a purchase flow, does not make returning report access obvious enough, and buries share/download actions too far down the final report.

## What this prototype includes

- Landing page with two clear paths:
  - Get OUT CHECK Report
  - Already purchased? Access My Reports
- Same-tab Tesla connection screen to avoid mobile pop-up warnings
- Returning-customer My Reports page
- Vehicle selection with year, model, nickname, mileage, and VIN ending
- Existing-report detection before checkout
- Simplified checkout
- Promo-code support with a free-report state
- Report-generation progress screen
- Report-ready screen with Copy Link, Email Report, and Save / Share PDF actions at the top
- Buyer Summary section before raw report data
- Sticky mobile share bar
- Mobile-first responsive layout

## How to run locally

Open `index.html` in your browser.

No build step is required.

## How to deploy quickly

### GitHub Pages

1. Create a new GitHub repo.
2. Upload these files:
   - `index.html`
   - `styles.css`
   - `app.js`
   - `README.md`
   - `IMPLEMENTATION_NOTES.md`
3. In GitHub, go to **Settings → Pages**.
4. Choose the main branch as the source.
5. Open the generated GitHub Pages URL.

### Netlify

1. Drag this folder into Netlify Drop.
2. Netlify will deploy it as a static site.

### Vercel

1. Import the GitHub repo into Vercel.
2. Deploy as a static project.

## Important

This is not production backend code. It is a front-end UX prototype.

Your dev will still need to connect it to:

- Tesla OAuth
- Tesla vehicle data
- Stripe checkout or Payment Element
- Report generation backend
- Existing report lookup
- Email recovery / magic links
- PDF generation

## Recommended production tech direction

Use this static prototype as the UX blueprint, then rebuild the production product in your existing stack. If you are starting fresh, a good structure would be:

- Next.js or React for the app
- API routes or backend service for Tesla OAuth and report generation
- Stripe for payment
- Database table for reports and report access
- Background job for report generation
- PDF generation endpoint

## Promo-code demo

Open this URL locally to simulate a free report flow:

```text
index.html?promo=freereport
```

In production, support URLs like:

```text
https://connect.onlyusedtesla.com/?promo=freereport
```

If the promo makes the report free, hide card fields and show only email confirmation.
