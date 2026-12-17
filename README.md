# NData
> [!WARNING]
> **Placeholder Data:** The hardware records currently in this repository are placeholder data for development and testing. They will be replaced with real, verified specifications soon.

A free, open archive of hardware history.

1. Set your repo link in `src/utils/site.ts` and `astro.config.mjs`.
2. Run `npm install`, then `npm run dev` or `npm run build`.
3. On GitHub, set Pages source to GitHub Actions.

Code: GPL-3.0. Data: ODbL 1.0.

## Add content

- News: copy `data/news/_template.md` and remove the `_`.
- Device: add `data/devices/<category>/<id>.json`.
- Images: put them in `public/assets/devices/<category>/<id>/` and list the paths in `images`.
