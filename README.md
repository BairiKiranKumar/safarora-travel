# safarora-travel

A concept website for Hyderabad travel agencies, built as a static Next.js site. The home page is the Safarora demo brand. Each agency also gets its own private page at `/for/<id>/`, which shows that agency's name, colours, contact details and packages and nothing from any other brand.

**Live demo:** [https://bairikirankumar.github.io/safarora-travel/](https://bairikirankumar.github.io/safarora-travel/)

Enquiries are composed as WhatsApp messages. Every brand currently runs in preview mode, so the site shows the exact message in a dialog with a Copy button and never opens WhatsApp or sends anything.

All prices, reviews and itineraries are samples.

## Screenshots

### Home & Search
![Safarora hero section with search bar](docs/screenshots/desktop-hero.jpg)

### Recommended Packages
![Safarora recommended packages grid with filters](docs/screenshots/desktop-packages.jpg)

### Package Detail
![Thailand Island Escape package detail page](docs/screenshots/desktop-package-detail.jpg)

### Panoramic Footer
![Safarora full-width responsive panoramic footer](docs/screenshots/desktop-footer.jpg)

### Mobile View
<img src="docs/screenshots/mobile-home.jpg" alt="Safarora mobile home view" width="320" />

## Run it

Requires Node 20 or newer.

```bash
npm install
npm run dev          # development server on http://localhost:3000
npm run build        # static export into out/
npm start            # serve out/ on http://localhost:3000
```

Checks:

```bash
npm run lint
npm run typecheck
npm test             # unit tests; the brand isolation test needs a build in out/
npm run test:e2e     # Playwright and axe, against the built site
```

## Edit a brand

Brands live in `src/brands/`. The demo brand is `safarora.ts`, and each agency has a file in `src/brands/pitches/`.

- `name`, `tagline`, `area` and `contact` are shown in the header, footer and WhatsApp message.
- `accent` and `onAccent` set the brand colour and the text colour used on it. The build checks that the pair has enough contrast.
- `heroSlides` lists the hero slides: the title words, the photo, the thumbnail and the caption.
- `packages` picks trips from the shared list in `catalog.ts`. Edit `catalog.ts` to change a trip's price, days, itinerary or photos for every brand.
- `whatsappMode` stays `"preview"` until a brand has agreed to receive real messages.

To add an agency, copy one of the files in `src/brands/pitches/`, give it a new `id` and `pitchId`, and add it to the `pitches` list in `src/brands/index.ts`. Every config is validated at build time, so a missing image or a duplicate id fails the build with a clear message.

After changing a brand's name or hero, refresh its link preview image with the site running:

```bash
npm run build && npm start
npm run previews     # writes public/og/<brand id>.jpg
npm run build        # include the new previews in out/
```

## Replace an image

Photos are listed in `scripts/image-sources.json`. Each entry has a `key` (the name the brands use), a `kind` (`hero`, `photo`, `thumb` or `cloud`), the Pexels photo id, the alt text, a focal point in percent, and the credit details.

1. Change the `pexelsId`, `alt`, `author`, `authorUrl` and `sourceUrl` of the entry. Adjust `focal` if the subject is off-centre.
2. Run `npm run images` to rebuild every image, or `npm run images -- <regex>` to rebuild only matching keys (for example `npm run images -- ^goa`).
3. The script writes resized AVIF files to `public/images/`, updates `src/content/images.ts` and refreshes `docs/image-credits.md`.

Use only images whose licence allows free commercial use, such as Pexels or Unsplash.

## Credits

See `THIRD_PARTY_NOTICES.md` for component and font licences and `docs/image-credits.md` for photo credits.
