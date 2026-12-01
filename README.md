# Sofa Soirée — home page & 24/7 AI concierge

Luxury custom-sofa showroom site for Sofa Soirée, Johar Town, Lahore.

## The AI concierge (Google Gemini)

1. Copy `.env.example` to `.env.local`.
2. Add your key: `GEMINI_API_KEY=...` (get one at https://aistudio.google.com/apikey).
3. Restart `npm run dev`.

The key is only read on the server (`src/app/api/chat/route.ts`) and never reaches the browser.
Without a key, or if Gemini is unreachable, the chat automatically uses a built-in demo brain
(`src/lib/assistant/demo-brain.ts`), so the widget always works. The chat header shows
"Gemini AI" or "Demo mode" after the first reply. Set `GEMINI_MODEL` to pin a model
(default: `gemini-flash-latest`).

## Before launch: replace the demo content

Everything the site and the AI say comes from one file: `src/lib/business.ts`.

- **Real:** address, phone/WhatsApp, hours (until 11 PM), 5.0★ from 18 Google reviews, Instagram.
- **Demo — confirm with the showroom:** product names, starting prices (PKR), fabric tiers and
  uplifts, leg add-ons, lead times, and the five sample reviews (labelled on the page as illustrative).
- Photography is from Unsplash (free commercial licence). Swap in the showroom's own photos when available.

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
