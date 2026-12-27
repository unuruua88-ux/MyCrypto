# MyCrypto

A cryptocurrency dashboard with live prices, a personal portfolio, price alerts and AI chart analysis.

**Live site:** https://mycrypto-unur.vercel.app

![Dashboard with live prices and a TradingView chart](docs/dashboard.png)

> **Монголоор:** MyCrypto бол криптоны үнэ хянах, өөрийн хөрөнгөө бүртгэх, үнийн сануулга тавих, графикийн зургийг AI-аар шинжлүүлэх боломжтой вэб сайт. HelloAI сургалтын 17-р долоо хоногийн төсөл. Төлбөр нь туршилтын горимд байгаа тул жинхэнэ мөнгө авахгүй.

This is a learning project. Payments run in Stripe test mode, so no real money is charged, and nothing here is financial advice.

## Features

| Feature | What it does | Who can use it |
|---|---|---|
| Dashboard and Markets | Top 20 coins, market totals and TradingView charts. Prices refresh every 30 seconds | Everyone |
| Search | Finds any of the 250 largest coins by name or symbol | Everyone |
| Wallet | Connects MetaMask and shows the address, network and balance. Read-only: it never asks for a transaction | Everyone |
| Watchlist | Star coins to keep them in your own list | Signed in |
| Price alerts | The bell shows when a coin reaches your target price. Prices are checked while the site is open | Signed in |
| AI chart analysis | Upload a chart image and get the trend, entry, stop loss and targets. Results are saved in History | Signed in: 3 per day. Pro: unlimited |
| Portfolio | Records your holdings and calculates value, profit and loss from live prices | Pro |
| Pro subscription | Monthly or yearly plan through Stripe. You can cancel or resume at any time and keep Pro until the paid period ends | Signed in |

![Portfolio page with sample holdings](docs/portfolio.png)

## Built with

- **Next.js 14** (App Router), **React**, **TypeScript** and **Tailwind CSS**
- **NextAuth.js** for Google sign-in
- **PostgreSQL** on Neon, with **Prisma**
- **Stripe** for subscriptions
- **Google Gemini** for chart analysis
- **CoinGecko** and **TradingView** for market data
- **Vercel** for hosting

## Run it on your computer

You need [Node.js](https://nodejs.org) 18.17 or newer and a PostgreSQL database. [Neon](https://neon.tech) has a free plan.

1. Download the code and install the packages:

   ```bash
   git clone https://github.com/unuruua88-ux/MyCrypto.git
   cd MyCrypto
   npm install
   ```

2. Copy `.env.example` to a new file named `.env` and fill in the values from the table below.

3. Create the database tables:

   ```bash
   npm run db:push
   ```

4. Start the site and open http://localhost:3000:

   ```bash
   npm run dev
   ```

### Settings

| Name | Needed for | Where to get it |
|---|---|---|
| `DATABASE_URL` | Everything except browsing prices | Your PostgreSQL provider |
| `NEXTAUTH_URL` | Sign-in | `http://localhost:3000` on your computer |
| `NEXTAUTH_SECRET` | Sign-in | Any long random text |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Sign-in | [Google Cloud Console](https://console.cloud.google.com/auth/clients). Add the redirect URI `http://localhost:3000/api/auth/callback/google` |
| `GEMINI_API_KEY` | AI chart analysis | [Google AI Studio](https://aistudio.google.com/apikey) |
| `STRIPE_SECRET_KEY` | Pro subscription | [Stripe](https://dashboard.stripe.com), test mode |
| `NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY`, `NEXT_PUBLIC_STRIPE_PRICE_PRO_YEARLY` | Pro subscription | The price IDs of your Stripe product |
| `STRIPE_WEBHOOK_SECRET` | Pro subscription | A Stripe webhook that sends the three `customer.subscription` events (`created`, `updated`, `deleted`) to `/api/stripe/webhook` |

The other names in `.env.example` come from the course template and can stay empty. Never commit your `.env` file: it holds your secrets, and Git is already set to ignore it.

## Project structure

```
prisma/schema.prisma   Database tables
src/app/               Pages, one folder per page
src/app/api/           Server routes: prices, portfolio, alerts, watchlist, AI and Stripe
src/components/        Parts of the interface, such as the search box and the bell
src/lib/               Shared code: sign-in, database, Stripe and coin search
```

## Credits

Made by [unuruua88-ux](https://github.com/unuruua88-ux) as a Week 17 project of the HelloAI course. It started from the course's template and was extended with help from Claude Code.
