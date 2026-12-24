# Sasa Tours — static site

Landing page for Sasa Tours (Marsa Alam, Red Sea): 13 trips with published euro
prices, hotel pickup, booking through WhatsApp.

This repository is the **static** build served by GitHub Pages. It is a copy of
the live Cloudflare Worker site at https://sasatours.shazli-manfaa.workers.dev.

## Files

- `index.html`, `site.css`, `app.js` — the page, with the data call pointed at
  `data.json` and the images at the repository root.
- `data.json` — trips and settings, exported from the Worker's KV store. Edit
  this file to change trips, prices or text.
- `*.webp` — the site images.
- `favicon.svg`

## What works here and what does not

- Works: page, trips, prices, WhatsApp booking, contact links.
- Not included: the admin dashboard, which stays on the Cloudflare Worker.
