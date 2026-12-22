# NData

A free, open archive of hardware history.

1. Set your repo link in `src/config.ts` and `astro.config.mjs`.
2. Run `npm install`, then `npm run dev` or `npm run build`.
3. On GitHub, set Pages source to GitHub Actions.

Code: GPL-3.0. Data: ODbL 1.0.

## Add content

- News: copy `data/news/_template.md` and remove the `_`.
- Device: add `data/devices/<category>/<id>.json`.
- Images: put them in `public/assets/devices/<category>/<id>/` and list the paths in `images`.
- Pages: edit `src/content/<lang>/<page>.md`.
- Sources: a list of links, or names with links: `"sources": {"Official page": "https://example.com"}`.
