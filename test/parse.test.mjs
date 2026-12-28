import fs from 'fs';
global.window = { SZ: {} };
await import('../js/parse.js');
const cases = JSON.parse(fs.readFileSync(new URL('./parse.cases.json', import.meta.url)));
const now = new Date(2026, 11, 28);
let ok = 0,
  fields = 0,
  good = 0;
for (const [text, want] of cases) {
  const got = SZparse(text);
  let bad = [];
  for (const k in want) {
    fields++;
    if (JSON.stringify(got[k]) === JSON.stringify(want[k])) good++;
    else bad.push(`   ${k}: got ${JSON.stringify(got[k])} want ${JSON.stringify(want[k])}`);
  }
  if (bad.length)
    console.log(
      'x ' +
        text.slice(0, 90).replace(/\n/g, ' / ') +
        '\n' +
        bad.join('\n') +
        '\n   = ' +
        JSON.stringify(got),
    );
  else ok++;
}
function SZparse(t) {
  return window.SZ.parse(t, now);
}
console.log(`${ok}/${cases.length} texts, ${good}/${fields} fields`);
process.exitCode = ok === cases.length ? 0 : 1;
