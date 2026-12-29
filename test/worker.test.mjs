import assert from 'assert';
import fs from 'fs';
/* worker.js is a module, and package.json leaves .js files as plain scripts */
const code = fs.readFileSync(new URL('../worker.js', import.meta.url));
const { default: worker } = await import(`data:text/javascript;base64,${code.toString('base64')}`);
const env = { ASSETS: { fetch: () => new Response('page') } };
const go = async (url) => {
  const r = await worker.fetch(new Request(url), env);
  return r.headers.get('location') || `${r.status} ${await r.text()}`;
};
const home = 'https://byoffhand.com/slopzero/';
assert.equal(await go(home), '200 page');
assert.equal(await go(`${home}?from=mail`), '200 page');
assert.equal(await go('https://byoffhand.com/slopzero'), home);
assert.equal(await go('https://www.byoffhand.com/slopzero'), home);
assert.equal(await go('https://www.byoffhand.com/slopzero/?from=mail'), `${home}?from=mail`);
assert.equal(await go(`${home}nope`), '404 Not found');
console.log('worker ok');
