# Sending posters between devices

Saved posters live in one browser. This page explains how they get to another one, why it works this way, and what to keep in mind when changing it.

## What it replaces

The old "Moving devices" section saved a `.json` file on one device and opened it on the other. It never said how to get the file across, "Save a copy" was easy to confuse with saving a poster, and it sat in a closed section at the bottom of the panel.

## The idea

**Opening the link is the import.** One link holds every saved poster, so most people never see an import screen. Pasting, dropping, and choosing a file are there for when the link opens in the wrong place.

Everything after the `#` in a link stays in the browser. It isn't sent to the server, so nothing is uploaded or stored.

## The journey

![Three ways to reach a new device, all ending at the arrival screen and then Saved posters](sending/journey.png)

| Where someone starts | What they do |
| --- | --- |
| The link opens in their browser | Nothing. The arrival screen is already there |
| The link opened inside a mail or chat app, or it's sitting in a message | Copy it, and paste it into the main box on the start page |
| They went to the new device first | Open Saved posters, press Add posters, and follow the steps there |

## The screens

### Sending

![Saved posters with a Send button, and the panel with a code to scan](sending/computer-send.jpg)

- On a phone or tablet, **Send to another device** opens the share sheet with the link ready.
- On a computer it shows a code to scan and a **Copy link** button. Share sheets on computers are patchy, and Firefox has none.
- When there are too many posters for a code to scan well, the panel says so and offers only the link.

### Arriving

![A link recognized on the start page, and five posters arriving](sending/computer-arrive.jpg)

- Every poster has a checkbox, and all are ticked to start. The button counts along: "Add all 5", "Add 3", then "Add", switched off, at none.
- Nothing is saved until someone presses the button, because a link can come from anybody. Adding can be undone.
- A poster already saved here arrives unticked and marked "Already saved". If it's the same design and headline with different details, it says "Replaces the one saved here".
- A link to one poster skips this screen and opens ready to edit.
- The link is taken in once. Reloading the page doesn't offer the posters again.

### Adding by hand

![Add posters on a computer, and forty posters in one code](sending/computer-add-and-forty.jpg)

- The empty Saved posters screen asks "Posters on another device?". Once there are posters, a dashed **Add posters** tile follows the last one.
- The box takes a link or poster codes. A paste works anywhere on the panel, with no button to press after.
- Files can be dropped anywhere on the panel. It reads copies saved the old way, and text files with a link in them.
- On a touch screen, one **Paste link** button does it. If the browser won't allow that, the box appears instead.

### On a phone

![Empty, adding, arriving, and added, on a phone](sending/phone.jpg)

## How the link works

`js/pack.js` does the packing, and `test/pack.test.mjs` tests it. A link ends in one of these:

| Ending | Used for |
| --- | --- |
| `#a=…` | Links to share. Letters, digits, `-` and `_` only |
| `#A=…` | The same posters in the 43 characters a QR code packs tightest |
| `#FOLK-UKNF&w=…` | The older link to one poster, from Copy link under Output. Still works |

1. **Designs** become bits. A plain code like `FOLK-UKNF` takes about four bytes.
2. **Words** are stored once, however many designs share them.
3. **Text is squeezed** by a small model that guesses each letter from the ones before it. It starts out having read about 2,000 characters of typical poster wording, so "Saturday" or "Doors at 7" cost almost nothing.
4. **Two check letters** at the end show whether the whole link arrived. If not, the page says "Part of that link is missing".

### Sizes

Averages over random picks from the 134 messages in `test/parse.cases.json`:

| Posters | Link, characters | Code, squares wide |
| ---: | ---: | ---: |
| 1 | 116 | 38 |
| 8 designs for one event | 155 | 42 |
| 5 different events | 340 | 59 |
| 12 different events | 777 | 85 |
| 20 different events | 1,153 | 102 |
| 30 different events | 1,705 | 121 |
| 40 different events | 2,147 | 137 |

Standard compression came out at more than twice these lengths. Codes up to 133 squares wide scanned well with a phone camera, so that's the most the page will show. It holds 35 to 40 different events, or far more designs of the same one.

### What the link leaves out

It carries the poster's finished words but not the sentence first typed. On the other device, "Retype everything" starts from the poster's own lines. Keeping the sentence made links 40 to 50% longer.

Recent shuffles and the poster size don't travel either.

## Before you change it

Links live on in messages and mail, so an old one has to keep working.

- **New style or topic:** add it to the end of `STYLES` or `TOPICS` in `js/pack.js`. A test fails until you do.
- **Never edit** the sample wording (`PRIME`) or the guessing model. Every link already sent depends on them exactly. A test holds one link that must never change.
- **A better packing** needs a new letter in place of the `a`, with the old one still read. Pages from before the change will ask people to reload.

## Ideas not used

- **A short code to type, or automatic syncing.** Both mean storing people's words on a server, which breaks the promise that what they type stays in their browser.
- **Finished PDFs and images that reopen for editing.** Each file would carry its own design. It suits "same poster, new date", but it moves one poster at a time, and chat and social apps usually strip hidden details from images. Parked as a separate idea.
- **Choosing which posters to send.** The choice is on the arrival screen for now.

## Worth knowing

- Sending makes a copy. Later changes on one device don't show up on the other.
- Anyone with the link can see the posters in it.
- Links look long when pasted into an email. How the common message apps treat them still needs testing.
- A shared link has no preview picture yet, because `index.html` has no social preview tags.

## The wireframes

These came first, and the screens above follow them.

![Phone to computer](sending/wireframe-phone-to-computer.png)
![Computer to phone](sending/wireframe-computer-to-phone.png)
![The start page and an empty Saved posters](sending/wireframe-start-and-empty.png)
![Adding by hand](sending/wireframe-add.png)
