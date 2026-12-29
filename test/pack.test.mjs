import assert from 'assert';
import fs from 'fs';
global.window = { SZ: {} };
for (const f of ['make', 'parse', 'pack', 'codes']) await import(`../js/${f}.js`);
const SZ = window.SZ,
  P = SZ.pack,
  K = SZ.codes;
for (const s of P.styles) SZ.styles[s] = {};
const page = 'https://example.com/p/',
  texts = JSON.parse(fs.readFileSync(new URL('./parse.cases.json', import.meta.url))).map((c) => c[0]),
  words = (say) => K.words({ ...SZ.parse(say, new Date(2026, 11, 28)), say });

/* every style and topic the page knows has a place in a link */
const files = fs.readdirSync(new URL('../js/styles', import.meta.url)).map((f) => f.replace('.js', ''));
assert.deepEqual(
  files.filter((f) => f !== 'kit' && !P.styles.includes(f)),
  [],
  'add new styles to the end of STYLES in js/pack.js',
);
assert.deepEqual(
  SZ.topics.filter((t) => !P.topics.includes(t)),
  [],
  'add new topics to the end of TOPICS in js/pack.js',
);

/* there and back, by link and by QR code */
const there = (items) => {
  const { link, code } = P.link(page + '#old', items);
  const got = P.find(`Look: ${link}, nice`),
    scanned = P.find(code.join(''));
  assert.deepEqual(got, scanned);
  assert.equal(got.items.length, items.length);
  got.items.forEach((g, i) => {
    const it = items[i];
    assert.ok(K.same(g, it), `${K.write(g.s, g.c, g.p)} was ${K.write(it.s, it.c, it.p)}`);
    assert.ok(P.alike(g.w, it.w), it.w && it.w.say);
    assert.equal(g.n, it.n || (it.w ? it.w.title.trim() : ''));
  });
  return { link, code };
};
const codes = ['UKNF', 'UKNF-T03', 'X7WA-C7KQ-GABC-L234', 'UTE4-T17-X0', 'A30', 'MYPOSTER12-X1'];
const all = texts.map((t, i) => ({
  s: P.styles[i % P.styles.length],
  c: codes[i % codes.length],
  w: words(t),
  ...(i % 5 ? {} : { p: ['#77814a', '#000000', '#f7eed8'].slice(0, 1 + (i % 3)) }),
  ...(i % 7 ? {} : { n: `Mine ${i} 🎷` }),
}));
all.forEach((it) => there([it]));
there(all);
there([]);
there([{ s: 'glow', c: 'UTE4', w: null }, all[0], all[1], all[0], { ...all[0], c: 'AF62' }]);
there(Array.from({ length: 500 }, (_, i) => all[i % all.length]));

/* links already sent have to keep working: this one must never change, and never be updated */
const kept = [
  {
    s: 'folk',
    c: 'UKNF-T03-C7KQ',
    w: words('Bake sale this Saturday, 10 to 2, in the school gym'),
    n: 'Mine',
  },
  { s: 'glow', c: 'UTE4', p: ['#77814a'], w: words('Café Ünder, 9pm Friday at Phil’s Bar') },
];
const FOREVER =
  'https://example.com/p/#a=AIFySwuD9S4AwfKJNBd4FKT2YS9dZd9SI8Xw3UWf6r2LlyZIwy1kKnF6HyV6P1AstOqraRqBg5TyQPfbsU2By5EOCS9fo57B_LLOGHYN9';
assert.equal(P.link(page, kept).link, FOREVER);
assert.deepEqual(
  P.find(FOREVER).items.map((it) => [it.s, it.c, it.n, it.w.when]),
  [
    ['folk', 'UKNF-T03-C7KQ', 'Mine', ['Saturday, January 2', '10 to 2']],
    ['glow', 'UTE4', 'Café Ünder', ['Friday, January 1', '9 pm']],
  ],
);

/* a link that lost some of its letters says so, wherever it was cut */
for (let i = page.length + 3; i < FOREVER.length; i++) {
  const got = P.find(FOREVER.slice(0, i));
  assert.ok(got.wrong === 'cut', `cut at ${i}`);
}
assert.deepEqual(P.find(page + '#b=whatever'), { wrong: 'newer' });
assert.equal(P.find('Folk night, 9pm #tickets'), null);
assert.equal(P.find(page + '#FOLK-UKNF&w=abc'), null);

/* short enough to scan: five events in a small code, forty in the largest one the page shows */
const size = (n) => {
  let most = 0;
  for (let i = 0; i + n <= all.length; i += n)
    most = Math.max(most, P.link(page, all.slice(i, i + n)).link.length);
  return most;
};
console.log(`pack ok, longest links: 1 poster ${size(1)}, 5 posters ${size(5)}, 40 posters ${size(40)}`);
