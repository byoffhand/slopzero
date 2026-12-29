/* Catches accidental changes to the artwork. Every poster below is drawn and compared with a fingerprint in draw.json.
   After a change you meant to make, look at the gallery, then run: node test/draw.test.mjs --update */
import assert from 'assert';
import crypto from 'crypto';
import fs from 'fs';
import vm from 'vm';

const at = (p) => new URL(`../${p}`, import.meta.url);
/* Glow paints two bitmaps. They come out blank here, and the shapes and words around them are still checked */
const paper = {
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  putImageData() {},
  fillRect() {},
  drawImage() {},
};
global.window = global;
global.document = { createElement: () => ({ getContext: () => paper, toDataURL: () => 'data:,' }) };
/* the page's own list of scripts, so the test can't fall behind it */
const scripts = [...fs.readFileSync(at('index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)]
  .map((m) => m[1])
  .filter((f) => !/(pdf|codes|shelf|page)\.js$/.test(f));
for (const f of scripts) vm.runInThisContext(fs.readFileSync(at(f), 'utf8'), f);
const SZ = window.SZ;
await SZ.load(
  Object.fromEntries(
    Object.entries(SZ.faces).map(([k, src]) => {
      const b = fs.readFileSync(at(src));
      return [k, b.buffer.slice(b.byteOffset, b.byteOffset + b.length)];
    }),
  ),
);

const texts = [
  SZ.tries.Concert[0],
  SZ.tries.Fundraiser[0],
  'Candlelight vigil for the flood victims, Sunday 8pm at Memorial Park',
  'Closed until January 18',
].map((t) => SZ.parse(t));
const print = (svg) =>
  crypto
    .createHash('sha256')
    .update(svg.replace(/\bz\d+\b/g, 'z'))
    .digest('hex')
    .slice(0, 12);
const now = {};
const draw = (name, style, d, code, size, mine) => {
  const { svg } = SZ.make(style, d, code.toLowerCase(), size, mine);
  assert.ok(!/NaN|undefined|Infinity/.test(svg), `${name} has a broken number in it`);
  now[name] = print(svg);
};
for (const s in SZ.styles) {
  (SZ.good[s] || []).forEach((c, i) => draw(`${s}-${c}`, s, texts[i % 2], c));
  ['A2BC', 'D3EF', 'G4HJ', 'K5LM'].forEach((c, i) => {
    Object.keys(SZ.sizes).forEach((z) => draw(`${s}-${c} ${z}`, s, texts[i], c, z));
    draw(`${s}-${c} in chosen colours`, s, texts[i], c, null, ['#1c2350', '#f8ebd5', '#ef783e']);
    /* one part changed on its own */
    for (const part of ['T01', 'CQ2W', 'GQ2W', 'LQ2W'])
      draw(`${s}-${c}-${part}`, s, texts[i], `${c}-${part}`);
  });
}

/* a code means the same graphics on every size of sheet */
for (const s of SZ.current())
  for (const c of ['A2BC', 'D3EF', 'G4HJ', 'K5LM', 'N6PQ', 'R7ST', 'V8WX', 'Y9ZA'])
    for (const z of ['square', 'story', 'letter']) {
      const a = SZ.look(s, texts[1], c, 'poster'),
        b = SZ.look(s, texts[1], c, z);
      assert.equal(b.art.key, a.art.key, `${s}-${c} changes its graphics at the size ${z}`);
      assert.equal(b.face, a.face, `${s}-${c} changes its typeface at the size ${z}`);
    }

/* another layout keeps the drawing */
for (const s of ['cutout', 'headliner'])
  for (const c of SZ.good[s].slice(0, 6)) {
    const now = SZ.look(s, texts[0], c, 'letter');
    for (const v of SZ.others('layout', s, texts[0], c, 'letter', null, 5))
      assert.equal(v.art.name, now.art.name, `${s}-${c} loses its drawing in another layout`);
  }

/* an extra that can be switched changes the poster, and survives a change to another part */
const extra = (c) => SZ.make('thread', texts[0], c.toLowerCase());
assert.notEqual(print(extra('KQQT-X1').svg), print(extra('KQQT-X0').svg));
assert.equal(SZ.option('KQQT-T03', true), 'KQQT-T03-X1');
assert.equal(SZ.option('KQQT-X1', false), 'KQQT-X0');
assert.equal(extra('KQQT-CQ2W-X1').cast.toggle.on, true);

/* a second edition of a style starts from the same random picks, and leaves the first alone */
SZ.styles.folk2 = SZ.styles.folk;
const twice = ['folk', 'folk2'].map((s) => print(SZ.make(s, texts[0], 'uknf').svg));
assert.equal(twice[0], twice[1]);
delete SZ.styles.folk2;

const file = at('test/draw.json');
if (process.argv.includes('--update')) {
  fs.writeFileSync(file, `${JSON.stringify(now, null, 1)}\n`);
  console.log(`saved ${Object.keys(now).length} drawings`);
} else {
  const was = JSON.parse(fs.readFileSync(file, 'utf8'));
  const changed = Object.keys({ ...was, ...now }).filter((k) => was[k] !== now[k]);
  assert.equal(changed.length, 0, `${changed.length} drawings changed: ${changed.slice(0, 20).join(', ')}`);
  console.log(`drawings ok, ${Object.keys(now).length} unchanged`);
}
