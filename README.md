# HALVARD - Complete Source

This package matches the latest published header and first fold: emerald velvet, gold rail, mixed outerwear, small price tags on short strings, and no text beneath the garments.

## Files

- index.html: page structure, header, hero and preview dialogs.
- styles.css: layout, typography, lighting, rail and tags.
- app.js: garment data, prices, hover/touch interactions, search and previews.
- assets/: all clothing images, velvet background, favicon and local fonts.

## Run locally

Extract the ZIP and open this folder in a terminal, then run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser. No installation, build step, API key, or external runtime dependency is required.

## Deploy

Upload this folder's contents to a static web host. Keep index.html at the root and preserve the assets directory.

## Edit

- Brand and page copy: index.html.
- Garment images and product names: the garments array in app.js.
- Prices: the prices object in app.js. Dollar signs are displayed without a currency suffix.
- Tags, strings, background and rail: styles.css.

## Scope

This is a static design concept with a header, first fold, garment previews, local search and an empty bag preview. Checkout, payments and live store data are not connected. Clothing and backdrop concept imagery, plus local font files, are included.
