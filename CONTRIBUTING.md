# Contributing

Add one file per device: `data/devices/<category>/<id>.json`. Include sources. To name them, use `"sources": {"Official page": "https://example.com"}`. Run `npm run validate`.

By opening a pull request, you agree to license device data under LICENSE-DATA (ODbL 1.0) and code under LICENSE-CODE (GPL-3.0).

Translations: edit files in `src/i18n/community/`.

## Company logos

Put each logo in its own folder, for example `public/companies/nothing-tech/nothing-tech-logo.png`. Then add this to any device from that company:

```json
"logo": "companies/nothing-tech/nothing-tech-logo.png"
```

It applies to all devices with the same `manufacturer`. You can skip the field if the folder name matches the manufacturer (`Nothing` uses `public/companies/nothing/`). Use SVG, PNG, WebP, AVIF or JPG, with a background that reads well on a light tile.