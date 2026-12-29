# SlopZero

AI poster designs suck. SlopZero doesn't (as much).

**[Make a poster at byoffhand.com/slopzero](https://byoffhand.com/slopzero/)**

[![Four posters made with SlopZero: Plant Swap, Junglist Massive, Stomp Clap Hey, and Keytar Solo](docs/posters.jpg)](https://byoffhand.com/slopzero/)

Type what's happening in your own words and get a finished poster to print or post. It's a free web page with no account, no image generator, and no language model.

> Bake sale this Saturday, 10 to 2, in the school gym. All money goes to the band trip.

## How it works

1. **It reads your words.** Plain rules sort the text into a headline, date, place, and details. You can fix anything that lands in the wrong spot.
2. **It designs a poster.** There are fourteen styles. Each has its own typefaces, colours, layouts and artwork, and rules that keep the text readable.
3. **It gives you a file.** Download an image or a vector PDF. Sizes are square, 4:5, 9:16, letter, tabloid and 18 × 24 in.

Every poster has a code, such as `FOLK-UKNF`. The same code and the same words always give the same poster. Shuffle picks a new code.

What you type stays in your browser unless you share a link or send your posters to another device, because the link carries the words. Colour photos are read on your device and never uploaded.

## Run it

There is nothing to install or build. The page loads its fonts as files, so it needs a local web server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

`styles.html` is a gallery of every style, used for reviewing design changes.

## Test it

The tests need Node and nothing else:

```
npm test
```

They also run on GitHub with every push. One of them draws 1,085 posters and reports any that changed. If you meant to change them, look at the gallery, then run `node test/draw.test.mjs --update`.

The code is formatted with [Prettier](https://prettier.io): `npx prettier --write .`

## Put it online

The page works from any static host, in any folder. For byoffhand.com/slopzero it has its own Cloudflare Worker:

- `wrangler.jsonc` has the address and settings.
- `.assetsignore` picks the files that get uploaded.
- `worker.js` answers when no file matches.

`npx wrangler dev` runs the same set-up on your computer, at http://localhost:8787/slopzero/. `npx wrangler deploy` puts it live.

## Find your way around

| File | What it does |
| --- | --- |
| `index.html`, `css/page.css`, `js/page.js` | The poster maker |
| `js/picks.js` | The checked designs, which ones a message sees first, and the examples |
| `js/parse.js` | Sorts typed text into poster parts |
| `js/make.js` | Draws a poster: sizes, typefaces and the call to a style |
| `js/styles/` | The styles, one file each. `kit.js` holds what they share |
| `js/stickers.js`, `js/drawings.js` | Drawings for Sticker and Slap, and the words that bring them out |
| `js/art.js`, `js/scenes.js`, `js/forms.js` | Artwork, drawn from paths |
| `js/palette.js`, `js/tones.js` | Colour sets, and colours people choose |
| `js/core.js` | Seeded randomness, colour maths and vector text |
| `js/parts.js` | Changes the typeface, colours, graphics or layout on its own |
| `js/codes.js`, `js/shelf.js` | Codes, links and saved posters |
| `js/pack.js` | Packs saved posters into a link, to [send to another device](docs/sending.md) |
| `js/pdf.js` | Image and PDF files |

**When you add a style,** also add its name to the end of `STYLES` in `js/pack.js`, so links can carry it.

**Before you change a style:** a code replays a fixed series of random picks. Adding to a list, reordering it, or adding a pick in the middle changes posters people already have.

If a style has to change that way, make a new edition and leave the old one alone:

1. Copy `js/styles/folk.js` to `js/styles/folk2.js`, name the style `SZ.styles.folk2` and add the file to `index.html` and `styles.html`.
2. Give `folk2` its own list of good codes in `js/picks.js`, and a first code in `styles.html`.
3. Make your changes in the new file.

New posters then get codes like `FOLK2-UKNF`. Codes without a number, like `FOLK-UKNF`, belong to the first edition and keep drawing the same poster. The page only offers the newest edition. Every edition shares `kit.js`, `js/make.js`, the colour sets and the artwork files, so only add to those. The tests tell you if an old poster changed.

## Contributing

Bug reports and ideas are welcome: [open an issue](https://github.com/byoffhand/slopzero/issues). If a poster came out wrong please include its code, the words you typed, and the size(s) you exported at.

Please open an issue before you write any code. Most changes to a style also change posters people already have, so it's worth agreeing on the plan first.

## Licence

[Functional Source License 1.1, with an Apache 2.0 future licence](LICENSE.md) (FSL-1.1-ALv2). You can use, change and share the code for anything except a competing commercial product or service. Each version becomes Apache 2.0 two years after it's released.

The bundled typefaces keep their own licences, in [`fonts/licenses`](fonts/licenses). So do [opentype.js](vendor/opentype.LICENSE) and [qrcode-generator](vendor/qrcode.LICENSE), which are both MIT.
