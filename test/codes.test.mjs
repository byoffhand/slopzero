import assert from 'assert';
const box = {};
let blocked = false;
global.localStorage = {
  getItem: (k) => {
    if (blocked) throw new Error('blocked');
    return k in box ? box[k] : null;
  },
  setItem: (k, v) => {
    if (blocked) throw new Error('blocked');
    box[k] = v;
  },
};
global.window = { SZ: {} };
await import('../js/make.js');
for (const k of 'mono sunrise incline headliner cutout archway folk overprint glow'.split(' '))
  window.SZ.styles[k] = {};
await import('../js/parse.js');
await import('../js/pack.js');
await import('../js/codes.js');
const K = window.SZ.codes;
let n = 0;
const list = (text, want, unsure = '', now = 'folk') => {
  const r = K.read(text, now);
  assert.equal(r.found.map((f) => K.write(f.s, f.c)).join(' '), want, text);
  assert.equal(
    r.unsure.map((u) => `${u.word}>${u.s}-${u.c}`.toUpperCase()).join(' '),
    unsure.toUpperCase(),
    text,
  );
  n++;
};
list('FOLK-UKNF', 'FOLK-UKNF');
list('folk uknf', 'FOLK-UKNF');
/* a style's one extra, on or off */
list('folk-uknf-x1', 'FOLK-UKNF-X1');
list('FOLK-UKNF-T03-C7KQ-X0', 'FOLK-UKNF-T03-C7KQ-X0');
list('uknf', '');
list('UKNF', 'FOLK-UKNF');
list('X739', 'GLOW-X739', '', 'glow');
list('glow-myposter', 'GLOW-MYPOSTER');
list(
  'Overprint 42DD\nGlow SCFM\nheadliner-cusd\nCutout K23S, Flow 6G7X',
  'OVERPRINT-42DD GLOW-SCFM HEADLINER-CUSD CUTOUT-K23S',
  'Flow>glow-6G7X',
);
list('Cutout\nPE84\n\nFolk\n5VGD\n\nGlow\nGZKZ', 'CUTOUT-PE84 FOLK-5VGD GLOW-GZKZ');
list(
  '* Mono CMJF -- I like this a lot, better with the typeface from Sunrise 5WDN\n* Overprint X739 and GDJM -- the circles look wonky\n* Folk X7WA, UKNF, P76G,  and DT47 - perfection',
  'MONO-CMJF SUNRISE-5WDN OVERPRINT-X739 OVERPRINT-GDJM FOLK-X7WA FOLK-UKNF FOLK-P76G FOLK-DT47',
);
list('Folk just rocks and glow also works', '');
list('Folk UKNF, folk uknf', 'FOLK-UKNF');
list('Headlnier BPYC', '', 'Headlnier>headliner-BPYC');
list('', '');
list('Nothing to see here', '');
const w = {
  say: 'Café Ünder – 9pm “tonight”',
  title: 'Café 🎷',
  kicker: '',
  support: ['with A + B'],
  when: ['9 pm'],
  where: ['Phil’s'],
  fine: [],
  topics: ['music'],
};
const link = K.link('https://example.com/p/#old', 'folk', 'UKNF', w);
assert.ok(link.startsWith('https://example.com/p/#FOLK-UKNF&w='));
assert.deepEqual(K.fromLink(link), { s: 'folk', c: 'UKNF', w });
list(`look: ${link} and Glow UTE4`, 'FOLK-UKNF GLOW-UTE4');
assert.deepEqual(K.read(link, 'glow').found[0].w, w);
assert.equal(K.fromLink('#FOLK-UKNF&w=broken').w, null);
assert.equal(K.fromLink('#NOPE-UKNF'), null);
assert.deepEqual(K.words({ title: 5, support: 'x', topics: ['constructor', 'food'] }), {
  say: '',
  title: '',
  kicker: '',
  support: [],
  when: [],
  where: [],
  fine: [],
  topics: ['food'],
});
const dyed = { s: 'folk', c: 'UKNF', w: null, p: ['#77814a', '#f7eed8'] };
assert.equal(K.write('folk', 'uknf', dyed.p), 'FOLK-UKNF-77814A-F7EED8');
assert.deepEqual(K.read('folk-uknf-77814a-f7eed8', 'glow').found, [dyed]);
assert.deepEqual(K.fromLink(K.link('https://e.com/', 'folk', 'UKNF', null, dyed.p)), dyed);
assert.deepEqual(K.fromLink(K.link('https://e.com/', 'folk', 'UKNF', w, dyed.p)), { ...dyed, w });
assert.deepEqual(
  K.read('I like FOLK-UKNF-77814A-F7EED8, and UTE4 in glow', 'glow').found.map((f) => K.write(f.s, f.c, f.p)),
  ['FOLK-UKNF-77814A-F7EED8', 'FOLK-UTE4'],
);
assert.equal(K.same(dyed, { ...dyed, p: undefined }), false);
const eight = 'FOLK-UKNF' + '-77814A'.repeat(8);
assert.equal(K.read(eight, 'glow').found[0].p.length, 8);
assert.equal(K.fromLink('#' + eight).p.length, 8);
const a = { s: 'folk', c: 'UKNF', w, n: 'One' };
assert.equal(K.save([a]).added, 1);
assert.ok(K.isSaved(a));
assert.equal(K.isSaved({ ...a, w: { ...w, when: ['10 pm'] } }), false);
K.name(a, 'Mine');
assert.equal(K.save([{ ...a, w: { ...w, when: ['10 pm'] } }]).added, 0);
assert.equal(K.all().saved.length, 1);
assert.equal(K.all().saved[0].n, 'Mine');
K.save([
  { s: 'glow', c: 'UTE4' },
  { s: 'glow', c: 'AF62' },
]);
assert.deepEqual(
  K.all().saved.map((q) => q.c),
  ['UTE4', 'AF62', 'UKNF'],
);
const file = JSON.stringify({ slopzero: 1, saved: K.all().saved });
assert.deepEqual(K.arrived(file).items, K.all().saved);
assert.equal(K.arrived('nope'), null);
assert.equal(K.arrived('{"saved":[]}'), null);
assert.deepEqual(
  K.arrived('{"slopzero":1,"saved":[{"s":"constructor","c":"AAAA"},null,{"s":"folk","c":"<b>"}]}').items,
  [],
);
assert.deepEqual(K.arrived(link).items, [{ s: 'folk', c: 'UKNF', w }]);
assert.deepEqual(K.arrived('https://e.com/#FOLK9-UKNF'), { wrong: 'newer' });
assert.equal(K.arrived('Meet at Folk UKNF, #1 in town'), null);
assert.equal(K.twin({ s: 'folk', c: 'UKNF', w: { ...w, when: ['noon'] } }).n, 'Mine');
assert.equal(K.twin({ s: 'folk', c: 'UKNF', w: { ...w, title: 'Other' } }), undefined);
K.remove([{ s: 'glow', c: 'UTE4' }]);
assert.equal(K.all().saved.length, 2);
for (let i = 0; i < 60; i++) K.saw('folk', 'A' + i);
K.saw('folk', 'A30');
assert.equal(K.all().recent.length, 40);
assert.equal(K.all().recent[0].c, 'A30');
box['slopzero-1'] = '{broken';
assert.equal(K.all().saved.length >= 0, true);
blocked = true;
K.save([a]);
assert.equal(K.kept, false);
assert.ok(K.isSaved(a));
/* codes with parts changed on their own */
list('FOLK-UKNF-T03-C7KQ', 'FOLK-UKNF-T03-C7KQ');
list('I like folk-uknf-gx7a-lbcd, and Glow UTE4-T17 too', 'FOLK-UKNF-GX7A-LBCD GLOW-UTE4');
list('FOLK-UKNF-T03-C7KQ-GABC-L234', 'FOLK-UKNF-T03-C7KQ-GABC-L234');
const own = { s: 'folk', c: 'UKNF-T03-L2AB', w, p: ['#77814a'] };
assert.deepEqual(K.fromLink(K.link('https://e.com/', own.s, own.c, w, own.p)), own);
assert.deepEqual(K.read('FOLK-UKNF-T03-L2AB-77814A').found, [{ ...own, w: null }]);
blocked = false;
K.set([]);
K.save([own]);
assert.equal(K.all().saved[0].c, 'UKNF-T03-L2AB');
/* editions: a number after the style's name, and none for the first */
assert.equal(K.isNewer('FOLK-UKNF'), false);
assert.equal(K.isNewer('FOLK2-UKNF'), true);
assert.equal(K.isNewer(`#FOLK2-UKNF&w=${K.pack(w)}`), true);
assert.equal(K.fromLink('#FOLK2-UKNF'), null);
list('FOLK2-UKNF-C7KQ-77814A', '');
list('FOLK1-UKNF and folk1 x7wa', 'FOLK-UKNF FOLK-X7WA');
window.SZ.styles.folk2 = {};
assert.ok(!window.SZ.current().includes('folk') && window.SZ.current().includes('folk2'));
assert.equal(K.isNewer('FOLK2-UKNF'), false);
list('FOLK-UKNF, FOLK2-UKNF\nfolk2 x7wa', 'FOLK-UKNF FOLK2-UKNF FOLK2-X7WA');
list('Folc UKNF', '', 'Folc>folk2-UKNF');
list('FOLK3-UKNF, GLOW-UTE4', 'GLOW-UTE4');
const second = { s: 'folk2', c: 'UKNF-T03', w, p: ['#77814a'] };
assert.deepEqual(K.fromLink(K.link('https://e.com/', 'folk2', 'UKNF-T03', w, second.p)), second);
K.set([]);
K.save([second, { s: 'folk', c: 'UKNF-T03', w, p: ['#77814a'] }]);
assert.deepEqual(
  K.all().saved.map((q) => q.s),
  ['folk2', 'folk'],
);
console.log(`codes ok, ${n} lists read`);
