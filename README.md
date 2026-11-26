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

Orders are saved to `data/orders.json` (git-ignored; it holds customer details). See them at `/studio`: set `ADMIN_PASSWORD` in `.env` and sign in with it at `/studio/login`. Sessions last 14 days; five wrong guesses lock that IP out for 15 minutes; changing the password signs everyone out.

## Deploy

Uses `@sveltejs/adapter-node` because orders are written to disk, so host it somewhere with a persistent disk (a VPS, Railway, Render or Fly with a volume).

```sh
npm run build
node build
```

Set `VERIFY_ET_API_KEY` (and `ADMIN_PASSWORD`) in the host's environment. Mock mode never runs in production.
