# algocap.ai

Website for Algorithmic Capital. Plain static HTML/CSS/JS, no build step.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Structure

- `index.html` – the single page (hero, about, approach, principles, contact, disclaimer)
- `assets/css/style.css` – styles
- `assets/js/main.js` – hero animation, scroll effects, contact form
- `contact/` – redirect so the old `/contact` URL keeps working

## Before launch

- Set `data-endpoint` on the contact form in `index.html` (e.g. a Formspree URL).
- Have counsel review the copy and footer disclaimer.
- Deploy to any static host (GitHub Pages, Cloudflare Pages, Netlify) and point `algocap.ai` DNS at it.
