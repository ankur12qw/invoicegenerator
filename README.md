# SnapInvoice — free invoice & quote generator

An Angular app that makes professional PDF invoices and quotes in the browser.
No sign-up, no server, no database. Data is saved in the user's browser.

**How it makes money:** the free version is fully usable. A one-time **Pro** upgrade
(sold through [Lemon Squeezy](https://www.lemonsqueezy.com)) unlocks:

- Logo on the invoice
- No "Made with SnapInvoice" footer
- Saved clients
- Brand color

## Run locally

Requires Node.js 22.12+ (or 24+).

```bash
npm install
npm start          # http://localhost:4200
npm run build      # production build in dist/invoice-app/browser
```

## Launch checklist

### 1. Set up payments (Lemon Squeezy)

1. Create a free account at lemonsqueezy.com and a store. Lemon Squeezy is the
   merchant of record, so it handles VAT/sales tax and pays you out.
2. Create a product, for example "SnapInvoice Pro", price **$12**, single payment.
3. In the product settings, turn on **License keys** (activation limit 3 is a good default).
4. Copy the product's **checkout link** and its **product ID**.
5. Put them in `src/app/config.ts`:
   ```ts
   checkoutUrl: 'https://yourstore.lemonsqueezy.com/buy/xxxx',
   lemonProductId: 123456,
   priceLabel: '$12 one-time',
   ```
6. Test with Lemon Squeezy **test mode**: buy with a test card, paste the key into the app.

### 2. Deploy (free)

**Netlify:** "Add new site → Import from Git", pick this repo. `netlify.toml` already sets
the build command and output folder.

**Vercel:** import the repo, framework "Angular", output directory `dist/invoice-app/browser`.

Optional: buy a domain (~$10/year), for example `snapinvoice.app`, and connect it.

### 3. Rename (recommended)

"SnapInvoice" is a placeholder. Check the name isn't taken, then change it in
`src/app/config.ts` and `src/index.html` (title, description, FAQ text).

### 4. Get the first users

- Post it where freelancers ask for invoicing tools: Reddit (r/freelance, r/smallbusiness,
  r/SideProject — read each sub's self-promotion rules), Indie Hackers, Product Hunt.
- Make niche landing pages later, e.g. "invoice template for photographers", "GST invoice
  generator", each pointing at the same tool. These rank more easily than "invoice generator".
- Ask early users what Pro feature they would pay for, and build that next.

## How it works

| File | Purpose |
|---|---|
| `src/app/config.ts` | App name, price label, checkout link, product ID, currencies |
| `src/app/invoice-draft.service.ts` | The invoice form; auto-saves to localStorage |
| `src/app/license.service.ts` | Lemon Squeezy license validate/activate/deactivate |
| `src/app/clients.service.ts` | Saved clients (Pro) |
| `src/app/editor/` | Left-hand form |
| `src/app/preview/` | The invoice sheet (also what gets printed) |
| `src/app/pro-dialog/` | Upgrade / license key dialog |
| `src/styles.css` | All styles, including the print (PDF) layout |

**PDF:** "Download PDF" opens the browser's print dialog with a print-only layout. Users pick
"Save as PDF". This gives sharp, selectable text with no PDF library.

**Licensing:** the key is checked with Lemon Squeezy's public license API from the browser
(no secret API key is used or needed). On each start the app re-validates the key and locks
Pro again if it was refunded or disabled; it stays unlocked when offline. Because the check
runs client-side, a technical user could bypass it. That's normal for low-price browser tools;
if piracy ever matters, move the check to a small serverless function.

## Ideas for later

- Recurring invoice reminders, invoice history list, CSV export (good Pro features)
- More templates/layouts
- Translations (invoice labels in other languages)
