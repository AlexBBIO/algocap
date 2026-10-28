# algocap.ai

Website for Algorithmic Capital LLC. Deliberately minimal: a one-line description, location, a contact form, and the legal disclaimer. Plain static HTML/CSS, no build step.

## Run locally

```bash
python3 -m http.server 8000
```

## Before launch

- Set `data-endpoint` on the form in `contact/index.html` (e.g. a Formspree URL).
- Have counsel review the copy and disclaimer.
- Deploy to any static host and point `algocap.ai` DNS at it.
