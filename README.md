# SlopZero

AI poster designs suck. SlopZero doesn't.

Type what's happening in your own words and get a finished poster to print or post. It's a free web page with no account, no image generator and no language model.

> Bake sale this Saturday, 10 to 2, in the school gym. All money goes to the band trip.

## How it works

1. **It reads your words.** Plain rules sort the text into a headline, date, place and details. You can fix anything that lands in the wrong spot.
2. **It designs a poster.** There are eleven styles. Each has its own typefaces, colours, layouts and artwork, and rules that keep the text readable.
3. **It gives you a file.** Download an image or a vector PDF. Sizes are square, 4:5, 9:16, letter, tabloid and 18 × 24 in.

Every poster has a code, such as `FOLK-UKNF`. The same code and the same words always give the same poster. Shuffle picks a new code.

What you type stays in your browser unless you share a link, because the link carries the words. Colour photos are read on your device and never uploaded.

## Run it

There is nothing to install or build. The page loads its fonts as files, so it needs a local web server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. To host it, copy the folder to any static host.

`styles.html` is a gallery of every style, used for reviewing design changes.

## Test it

The tests need Node and nothing else:

```
node test/parse.test.mjs
node test/tones.test.mjs
node test/codes.test.mjs
node test/draw.test.mjs
```

The last one draws 625 posters and reports any that changed. If you meant to change them, look at the gallery, then run it again with `--update`.

## Find your way around

| File | What it does |
| --- | --- |
| `index.html`, `css/page.css`, `js/page.js` | The poster maker |
| `js/picks.js` | The designs offered first, and the examples |
| `js/parse.js` | Sorts typed text into poster parts |
| `js/styles.js`, `js/layouts.js`, `js/stickers.js` | The styles |
| `js/art.js`, `js/forms.js` | Artwork, drawn from paths |
| `js/palette.js`, `js/tones.js` | Colour sets, and colours people choose |
| `js/core.js` | Seeded randomness, colour maths and vector text |
| `js/parts.js` | Changes the typeface, colours, graphics or layout on its own |
| `js/codes.js`, `js/shelf.js` | Codes, links and saved posters |
| `js/pdf.js` | Image and PDF files |

**Before you change a style:** a code replays a fixed series of random picks. Adding to a list, reordering it or adding a pick in the middle changes posters people already have.

## Licence

[Functional Source License 1.1, with an Apache 2.0 future licence](LICENSE.md) (FSL-1.1-ALv2). You can use, change and share the code for anything except a competing commercial product or service. Each version becomes Apache 2.0 two years after it's released.

The bundled typefaces keep their own licences, in [`fonts/licenses`](fonts/licenses). So does [opentype.js](vendor/opentype.LICENSE), which is MIT.
