# algocap.ai

Website for Algorithmic Capital LLC. A single-page Next.js (App Router) site: the firm statement, location, and the legal disclaimer, over an animated canvas of simulated paths (decorative only, no real data).

## Develop

```bash
npm install
```

```bash
npm run dev
```

## Structure

- `app/page.tsx` – all page copy, including the disclaimer.
- `app/globals.css` – styling.
- `components/PathField.tsx` – the hero canvas animation (pauses off-screen, static under reduced motion).
- `app/opengraph-image.png` – social share image.

## Deploy (Vercel)

1. In Vercel, **Add New → Project** and import `AlexBBIO/algocap`. Next.js is detected automatically; no settings need changing.
2. Under **Settings → Environments → Production**, make sure the production branch is the branch that holds this site.
3. Under **Settings → Domains**, add `algocap.ai` (and `www.algocap.ai` redirecting to it).

## Before launch

- Have counsel review the copy and disclaimer.
