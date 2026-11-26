# Ephrata — portfolio & shop

A SvelteKit 3 site to show and sell original paintings. Buyers pay by bank transfer or telebirr from their own app, paste the receipt reference, and the payment is checked with the bank through [verify.et](https://verify.et) before the order is confirmed.

## Run it

```sh
npm install
cp .env.example .env   # then fill it in
npm run dev
```

With `VERIFY_ET_MOCK=true` and no API key, checkout runs in **test mode** during development: any reference starting with `TEST` passes (`TEST12000` pretends 12,000 birr was paid).

## Make it yours

| What | Where |
| --- | --- |
| Name, email, Instagram, location | `src/lib/site.ts` → `site` |
| **Bank / telebirr accounts buyers pay to** | `src/lib/site.ts` → `paymentMethods` |
| Paintings, series: titles, sizes, prices, text | `src/lib/artworks.ts` (only the first 3 are real; the rest are placeholder clones) |
| FAQ answers, marquee words | `src/lib/content.ts` |
| Images | `static/art/`, `static/img/portrait.jpg` |
| About page text | `src/routes/about/+page.svelte` |
| Colours and fonts | `src/app.css` (`:root` = dark default, `[data-theme=light]`) |

To mark a painting sold that you sold elsewhere, set `sold: true` on it in `artworks.ts`.

## How a purchase is checked

`src/routes/works/[slug]/buy/+page.server.ts` sends the reference to `POST https://verify.et/api/verify` (`src/lib/server/verify.ts`) along with your account as `settlementAccount`. An order is only created when all of these hold:

- verify.et says the transaction is real and successful
- the amount is at least the price, in ETB
- the money went to **your** account (verify.et's settlement match, the masked receiver account, or the receiver name)
- the payment is less than 14 days old (`site.maxPaymentAgeDays`)
- that receipt hasn't already been used for another order

If two people pay for the same piece at the same moment, the second order is saved as **refund due** and the buyer is told they'll be refunded.

## Orders

Orders are stored in one of two places, picked automatically:

- **Upstash Redis**, when `KV_REST_API_URL` + `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`) are set. Required on Vercel.
- **`data/orders.json`** otherwise (git-ignored; it holds customer details). Fine locally and on any host with a permanent disk.

On Vercel without Redis, checkout stays closed so nobody pays for an order that can't be saved.

See orders at `/studio`: set `ADMIN_PASSWORD` and sign in at `/studio/login`. Sessions last 14 days; five wrong guesses lock that IP out for 15 minutes; changing the password signs everyone out.

## Deploy

### Vercel

The build switches to `@sveltejs/adapter-vercel` automatically when Vercel builds it.

1. Import the GitHub repo. **Framework Preset: SvelteKit** (leave Build Command and Output Directory on their defaults — don't set `public`).
2. **Storage → Marketplace → Upstash (Redis)** → create a database and connect it to this project. That adds the `KV_REST_API_*` variables.
3. **Settings → Environment Variables**: add `VERIFY_ET_API_KEY` and `ADMIN_PASSWORD`.
4. Redeploy.

### Any Node host (VPS, Railway, Render, Fly)

```sh
npm run build
node build
```

Set `VERIFY_ET_API_KEY` and `ADMIN_PASSWORD`, and either give it a persistent disk for `ORDERS_FILE` or set the Upstash variables. Mock mode never runs in production.
