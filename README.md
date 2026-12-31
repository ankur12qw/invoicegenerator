# Billwisp — free invoice & quote generator

**Live:** https://invoicegenerator.sbankur.workers.dev

An Angular app that makes professional PDF invoices and quotes in the browser.
No sign-up, no server, no database. Data is saved in the user's browser.

**How it makes money:** the free version is fully usable. A one-time **Pro** upgrade
(sold through [Gumroad](https://gumroad.com)) unlocks:

- Logo on the invoice
- No "Made with Billwisp" footer
- Saved clients
- Brand color

**Running cost: $0.** Hosting is free on Cloudflare. Gumroad has no monthly fee and
takes a cut only when you sell (about 10% + $0.50 plus card processing, so you keep roughly
$9.60 of a $12 sale). Gumroad also collects and pays sales tax/VAT for you.

## Run locally

Requires Node.js 22.12+ (or 24+).

```bash
npm install
npm start          # http://localhost:4200
npm run build      # production build in dist/invoice-app/browser
```

## Launch checklist

### 1. Set up payments (Gumroad, free)

1. Sign up at gumroad.com with a **personal** email. Add your payout details under
   Settings → Payments (payouts start once your balance reaches Gumroad's minimum).
2. Create a product: **New product → Digital product**, name "Billwisp Pro", price **$12**.
3. In the product editor, open **Content → Insert → License key**. Gumroad will now email
   every buyer a unique key. The License key block shows the **product ID**; copy it.
4. Publish the product and copy its page URL, e.g. `https://yourname.gumroad.com/l/billwisp-pro`.
5. Put both in `src/app/config.ts`:
   ```ts
   checkoutUrl: 'https://yourname.gumroad.com/l/billwisp-pro',
   gumroadProductId: 'the-product-id-you-copied',
   supportEmail: 'you@example.com',
   ```
   Until `gumroadProductId` is set, the app shows "Payments are not set up yet" instead of
   activating.
6. Test: in Gumroad, give yourself a 100% discount code, buy your own product, and paste the
   key into the app. (Then reset the key's uses in the sale's details if you want.)

### 2. Deploy (Cloudflare Workers, free)

1. Sign up at dash.cloudflare.com.
2. **Workers & Pages → Create application → From Git repository**, connect GitHub, pick this repo.
3. Settings:
   - Project name: **invoicegenerator** (must match `name` in `wrangler.jsonc`)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
4. Deploy. You get a free `https://invoicegenerator.<your-subdomain>.workers.dev` address.
   Every push to `main` redeploys automatically.

`wrangler.jsonc` tells Cloudflare to serve `dist/invoice-app/browser` as static files (no server
code, so it stays within the free plan). `.node-version` sets the Node version and
`public/_headers` adds basic security headers. Netlify and Vercel also work with build command
`npm run build` and output folder `dist/invoice-app/browser`.

### 3. Get the first users

See [`docs/launch-posts.md`](docs/launch-posts.md) for ready-to-post text for Reddit,
Indie Hackers and Product Hunt.

- Post where freelancers ask for invoicing tools. Read each community's self-promotion rules.
- Later, add niche landing pages (e.g. "invoice template for photographers", "GST invoice
  generator") that point to the same tool. These rank more easily than "invoice generator".
- Ask early users which Pro feature they'd pay for, and build that next.

## How licensing works

`src/app/license.service.ts` calls Gumroad's public license API
(`POST https://api.gumroad.com/v2/licenses/verify`) straight from the browser. No secret key is
used. It handles Gumroad's quirks:

- **Refunds:** Gumroad still answers `success: true` for refunded keys, so the app checks the
  purchase's `refunded`, `chargebacked` and `disputed` flags, and locks Pro if any are set.
- **Use count:** each verify counts a "use" unless told not to. The app checks first without
  counting, then counts exactly one use when a key is activated in a new browser.
  One key works in `maxActivations` browsers (default 3).
- **Re-checks:** on every visit the key is re-checked (without counting a use). If Gumroad says
  the key is invalid or refunded, Pro is removed. If Gumroad is down or the user is offline,
  Pro stays on.
- **Resetting a key:** customers can't free up a use themselves. If someone needs a reset, open
  the sale in your Gumroad dashboard and reset the license's uses.

Because the check runs in the browser, a technical user could bypass it. That's normal for
low-price browser tools. If it ever matters, move the check into a small serverless function.

## Project layout

| File | Purpose |
|---|---|
| `src/app/config.ts` | App name, price label, Gumroad link and product ID, activations, currencies |
| `src/app/invoice-draft.service.ts` | The invoice form; auto-saves to localStorage |
| `src/app/license.service.ts` | Gumroad license check (see above) |
| `src/app/clients.service.ts` | Saved clients (Pro) |
| `src/app/editor/` | Left-hand form |
| `src/app/preview/` | The invoice sheet (also what gets printed) |
| `src/app/pro-dialog/` | Upgrade / license key dialog |
| `src/styles.css` | All styles, including the print (PDF) layout |
| `public/_headers` | Security headers for Cloudflare / Netlify |

**PDF:** "Download PDF" opens the browser's print dialog with a print-only layout. Users pick
"Save as PDF". This gives sharp, selectable text with no PDF library.

## Ideas for later

- Invoice history list, recurring invoice reminders, CSV export (good Pro features)
- More templates/layouts
- Translations (invoice labels in other languages)
