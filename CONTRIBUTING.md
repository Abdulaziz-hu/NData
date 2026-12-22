# Contributing

Add one file per device: `data/devices/<category>/<id>.json`. Include sources. To name them, use `"sources": {"Official page": "https://example.com"}`. Run `npm run validate`.

By opening a pull request, you agree to license device data under LICENSE-DATA (ODbL 1.0) and code under LICENSE-CODE (GPL-3.0).

Translations: edit files in `src/i18n/community/`.

## Device photos and their sources

`images` takes a plain path, or an object that also credits where the photo came from:

```json
"images": [
  "assets/devices/smartphones/google/google-pixel-1.jpg",
  {
    "file": "assets/devices/smartphones/google/google-pixel-2.webp",
    "source": "https://example.com/page",
    "name": "Example"
  },
  { "file": "https://example.com/photo.jpg", "source": "https://example.com/page" }
]
```

`file` is a path under `public/` or an `https://` image link. `source` and `name` are optional. Without `name`, the site shows the source's domain. Linked images can break if the other site removes or blocks them, so keep a local copy when you can.

## Company logos

Put each logo in its own folder, for example `public/companies/nothing-tech/nothing-tech-logo.png`. Then add this to any device from that company:

```json
"logo": "companies/nothing-tech/nothing-tech-logo.png"
```

It applies to all devices with the same `manufacturer`. You can skip the field if the folder name matches the manufacturer (`Nothing` uses `public/companies/nothing/`). Use SVG, PNG, WebP, AVIF or JPG, with a background that reads well on a light tile.