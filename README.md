# Anbaris · first drop

Static site for the Anbaris perfume brand, first drop: five 3 ml testers named after times of day, sold as one set of five for 100 EGP.

## Files
- `index.html` the page
- `site.css` styles (brand type, gradients, layout)
- `site.js` opening animation (clock dial), scroll reveals, "now" marker, total price
- `logo.jpg` the brand artwork used as the opening screen
- `favicon.svg`
- `*.woff2` self-hosted fonts: Bodoni Moda (Latin display), Amiri (Arabic headlines), IBM Plex Sans Arabic (Arabic text), Inter (small Latin labels)

## Deploy
Plain static files, no build step. Any static host works: upload this folder as the site root.
- GitHub Pages: repo > Settings > Pages > Deploy from a branch > main / root
- Cloudflare Pages: Direct upload, this folder as the output directory
- Netlify: drag the folder onto app.netlify.com/drop

`dist/index.html` is a single-file build with everything inlined, for hosts that take one file.

## Editing
- Times, notes and prices live in the `<article class="tester">` blocks: `data-time`, `data-price`, and the note text.
- Order links open WhatsApp to +20 112 693 1939 with the time prefilled. They were generated with a URL encoder; if you change the text, re-encode it.
- The total for the five is computed from the per-tester `data-price`.
