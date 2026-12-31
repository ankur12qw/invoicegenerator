# Billwisp launch posts

Replace `https://YOUR-SITE.workers.dev` with your live link before posting. Post from your own accounts, answer comments yourself, and read each community's rules first. Many subreddits only allow self-promotion in a weekly thread.

---

## Reddit: r/SideProject (self-promotion allowed)

**Title:** I built a free invoice generator that runs entirely in your browser (no sign-up, nothing uploaded)

**Body:**
I freelance on the side and got tired of invoice tools that want an account, an email, and a monthly plan just to send one PDF.

So I made Billwisp: https://YOUR-SITE.workers.dev

- Fill in your details, client and line items. Tax, discount and totals are calculated.
- Invoice or quote, 14 currencies
- Download as a PDF
- Everything is saved in your browser. There's no server and no database.

It's free to use. There's an optional one-time $12 Pro upgrade that adds a logo, a brand color and saved clients, and removes a small footer.

Built with Angular. I'd love feedback: what's missing that would stop you from using it for real invoices?

---

## Reddit: r/freelance or r/smallbusiness (check the rules; usually the weekly promo thread only)

**Comment for the promo thread:**
Free invoice and quote generator, no sign-up. Data stays in your browser, and you can export a PDF in about a minute. Feedback welcome: https://YOUR-SITE.workers.dev

Elsewhere in these subs, don't post links. Answer invoicing questions helpfully, and only mention the tool when someone asks for one.

---

## Indie Hackers (post in "Show IH" / Product launch)

**Title:** Launched Billwisp: a free, no-backend invoice generator with a $12 one-time upgrade

**Body:**
**What:** a browser-only invoice and quote generator for freelancers: https://YOUR-SITE.workers.dev

**Why:** most invoice tools are SaaS with accounts and subscriptions, but many freelancers send fewer than 5 invoices a month and just want a PDF.

**Model:** the free version is fully usable. A one-time $12 Pro upgrade adds a logo, a brand color, saved clients, and removes the footer. Payments and license keys go through Gumroad.

**Stack and cost:** Angular, static hosting on Cloudflare, and no server, so running costs are $0.

**What I'm testing:** whether a one-time price converts better than a subscription for this audience. I'll share numbers after 30 days.

Questions for you: would you pay for this? What would make it worth it?

---

## Product Hunt

Wait until you've had some feedback from Reddit/IH and fixed the obvious issues. Launch at 12:01 am Pacific time, Tuesday to Thursday.

- **Name:** Billwisp
- **Tagline (60 chars max):** Free invoices & quotes as PDF. No sign-up, no server.
- **Description:** Make a professional invoice or quote in under a minute. Everything runs in your browser and nothing is uploaded. Free to use; a one-time Pro upgrade adds your logo, brand color and saved clients.
- **First comment (maker):** Hi PH! I built Billwisp because I wanted to send a quick invoice without creating yet another account. It's free, and your data never leaves your device. I'd love to hear which feature you'd want next: recurring invoices, invoice history, or more templates?
- **Media:** a 1270×760 screenshot of the editor and preview side by side, plus one of the PDF output. A 30-second screen recording helps a lot.

---

## Before you post

- Make a real invoice yourself and print it to PDF, so you can check the output looks right.
- Do one test purchase on Gumroad with a 100% discount code and activate the key.
- Set `supportEmail` in `src/app/config.ts` so users can reach you.
