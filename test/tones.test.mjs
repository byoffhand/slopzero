import assert from 'assert';
global.window = {};
for (const f of ['core', 'palette', 'tones']) await import(`../js/${f}.js`);
const { tones: V, colour: C, sets } = window.SZ;
let n = 0;
const near = (x, y, t = 0.05) => {
  const p = C.lab(x),
    q = C.lab(y),
    d = Math.hypot(...p.map((v, i) => v - q[i]));
  assert.ok(d < t, `${x} is not close to ${y}`);
};
const is = (text, ...want) => {
  const r = V.read(text);
  assert.equal(r.list.length, want.length, `${text}: ${JSON.stringify(r)}`);
  want.forEach((w, i) => near(r.list[i].hex, w));
  assert.deepEqual(r.odd, [], text);
  n++;
};
/* numbers, however they are written */
for (const t of [
  '#8fa67a',
  '8fa67a',
  'rgb(143, 166, 122)',
  'RGB 143 166 122',
  '143, 166, 122',
  'R143 G166 B122',
  'r: 143, g: 166, b: 122',
  'rgb(56%, 65%, 48%)',
  'hsl(91, 20%, 56%)',
  'HSL 91° 20% 56%',
  'H91 S20 L56',
  'hsb(91, 26.5%, 65%)',
  'HSV 91 26.5 65',
  'H91 S26.5 B65',
  'cmyk(14%, 0%, 27%, 35%)',
  'C14 M0 Y27 K35',
  '14, 0, 27, 35',
  'cmyk 0.14 0 0.27 0.35',
  'lab(65.5 -14 21)',
  'Lab 65.5, \u221214, 21',
  'L65.5 a-14 b21',
])
  is(t, '#8fa67a');
is('#fff', '#ffffff');
is('#8fa67a #1a2a52', '#8fa67a', '#1a2a52');
is('rgb(214,40,40), navy and #fff', '#d62828', '#1a2a52', '#ffffff');
/* words */
is('red, white and blue', '#d62828', '#ffffff', '#2459c4');
is('red white blue', '#d62828', '#ffffff', '#2459c4');
is('navy blue', '#1a2a52');
is('Navy, Cream', '#1a2a52', '#f7eed8');
is('forest green cream', '#23562f', '#f7eed8');
is('burnt orange', '#bf5522');
is('grey', '#8b8b88');
is('gray', '#8b8b88');
is('the colour of moss', '#77814a');
is('burgundey', '#6d1a2d');
const one = (t) => {
  const r = V.read(t);
  assert.equal(r.list.length, 1, t);
  assert.deepEqual(r.odd, [], t);
  n++;
  return [C.L(r.list[0].hex), C.chroma(r.list[0].hex), r.list[0].hex];
};
const green = (h) => {
    const [, a, b] = C.lab(h);
    return a < -0.01 && b > 0.01;
  },
  blue = (h) => C.lab(h)[2] < -0.015;
let q = one('pale mossy green');
assert.ok(q[0] > 0.76 && green(q[2]), q);
q = one('shale blue');
assert.ok(q[0] < 0.65 && q[1] < 0.13 && blue(q[2]), q);
q = one('deep burgundy');
assert.ok(q[0] < 0.33 && C.lab(q[2])[1] > 0.05, q);
assert.ok(
  one('dark green')[0] < one('green')[0] &&
    one('green')[0] < one('light green')[0] &&
    one('light green')[0] < one('pale green')[0],
);
assert.ok(one('very dark green')[0] < one('dark green')[0]);
assert.ok(one('muted red')[1] < one('red')[1]);
assert.ok(blue(one('bluish grey')[2]));
/* what it can't read, it says */
assert.deepEqual(V.read('blorptastic').odd, ['blorptastic']);
assert.deepEqual(V.read('').list, []);
assert.deepEqual(V.read('rgb(300, 20, 20)').list, []);
assert.equal(V.read('rgb(300, 20, 20)').odd.length, 1);
assert.equal(V.read('red, orange, yellow, green, blue, purple, pink, brown, teal').over.length, 1);
V.read('((((#,,, %%% \u0001 1 2');
V.read('constructor toString __proto__');
/* a photo: mostly sky, some sand, a little red */
const px = [];
for (let i = 0; i < 1000; i++)
  px.push(...(i < 600 ? [143, 199, 234] : i < 940 ? [220, 199, 160] : [214, 40, 40]), 255);
const pic = V.sample(px);
near(pic[0], '#8fc7ea');
assert.equal(pic.length, 3);
near(
  pic.find((h) => C.lab(h)[1] > 0.1),
  '#d62828',
);
assert.deepEqual(V.sample([0, 0, 0, 0]), []);
/* a dressed set reads as well as the one it came from, and holds the colours asked for */
let kept = 0,
  tried = 0;
const wild = [
  'pale mossy green',
  'deep burgundy',
  'black',
  'white',
  'yellow',
  'black, white',
  'red, green',
  'neon pink, lime, cyan',
  'navy, cream, coral',
  'white, cream, ivory',
  'black, navy, charcoal',
  'red, orange, yellow, green, blue',
  '#808080',
];
for (const t of wild) {
  const mine = V.read(t).list.map((c) => c.hex);
  for (const k in sets) {
    const s = V.dress(sets[k], mine).set;
    assert.ok(
      s.every((h) => /^#[0-9a-f]{6}$/.test(h)),
      t,
    );
    assert.ok(
      C.contrast(s[0], s[1]) >= Math.min(4.5, C.contrast(sets[k][0], sets[k][1]) - 0.1),
      `${t} on ${k}: ${C.contrast(s[0], s[1])}`,
    );
  }
  const best = V.pick.length && ((V.now = mine), V.pick(Object.values(sets), window.SZ.rng(t)));
  V.now = null;
  for (const h of mine.slice(0, 2)) {
    tried++;
    if (best.includes(h)) kept++;
  }
}
/* one colour leads a sticker sheet, whether it is pale or strong */
for (const h of ['#3a8c42', '#ee7b22', '#d62828', '#2459c4', '#f8c9d5'])
  for (const k in sets)
    if (sets[k].length > 5) {
      const s = V.dress(sets[k], [h], [0, 2]).set;
      assert.ok(s.slice(0, 5).includes(h), `${h} on ${k}`);
    }
assert.ok(kept / tried > 0.6, `${kept} of ${tried}`);
console.log(`colours ok, ${n} read, ${kept} of ${tried} used exactly`);
