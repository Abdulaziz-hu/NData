# Contributing

Add one file per device: `data/devices/<category>/<id>.json`. Include sources. To name them, use `"sources": {"Official page": "https://example.com"}`. Run `npm run validate`.

By opening a pull request, you agree to license device data under LICENSE-DATA (ODbL 1.0) and code under LICENSE-CODE (GPL-3.0).

Translations: edit files in `src/i18n/community/`.

## Company logos

Manufacturer logos live in `public/assets/companies/`. Name each file after the lowercase, kebab-case form of the `manufacturer` value, for example `Nothing` → `nothing.svg`, `Samsung Electronics` → `samsung-electronics.svg`. Prefer SVG; `.webp`, `.png`, `.jpg`, and `.jpeg` are also supported. Use a transparent background that stays legible on a light tile.

If no matching file exists, the interface falls back to the manufacturer name automatically, so a missing logo never breaks a page.
