/* Colour sets chosen to work together. A seed picks one, nudges it, and the guardrails keep it readable. */
(function () {
  const SZ = window.SZ, C = SZ.colour;
  /* bg: ground, ink: main dark or light on it, a/b/c: supporting colours, light: the palest colour in the set */
  const sets = {
    meadow: ['#dfe8b0', '#35220f', '#3f7a2b', '#ffffff', '#8fb35a'],
    forest: ['#2c4a20', '#ffffff', '#f2e31c', '#8fb04a', '#17280f'],
    cyanotype: ['#fbfaf5', '#2b2b2e', '#0aa3e4', '#c9ccd0', '#e8432e'],
    oxblood: ['#7a2415', '#f3e8d3', '#e9b44c', '#b7cdd6', '#d4502b'],
    tomato: ['#e2432a', '#f6ead6', '#1d1714', '#f4b53f', '#f29b8c'],
    bone: ['#eae3d3', '#1b1a17', '#d13a24', '#8d9a8c', '#e3a32b'],
    ultramarine: ['#2438b8', '#f7efdf', '#ff6b43', '#9fc3ff', '#101a52'],
    mustard: ['#e8b32c', '#1e1a14', '#c43d1f', '#fbf2da', '#2f6d6b'],
    lagoon: ['#0f5c5c', '#f6ecd2', '#f29a2e', '#8fd0c0', '#062c2f'],
    rosewood: ['#f1c9c1', '#4a1022', '#c92f45', '#fff4ea', '#3c6e5c'],
    midnight: ['#151a35', '#f4ead2', '#e7a93a', '#5a76c9', '#c9412f'],
    clay: ['#c8653a', '#fff1dc', '#20302c', '#f2c56b', '#7e2f1b'],
    mint: ['#bfe0cc', '#12302b', '#e4532f', '#fdfaf0', '#2d8a6a'],
    plum: ['#3f1d4f', '#fbe9d0', '#f07b4a', '#b79be0', '#1d0c27'],
    linen: ['#f3eadb', '#25324d', '#d9542b', '#7ba7bc', '#eab444'],
    slate: ['#2f3336', '#f1efe9', '#6cb8f2', '#e8773d', '#8a9196'],
    lilac: ['#cfc3ea', '#241645', '#5b36c4', '#fdf8ee', '#ee6a4d'],
    pine: ['#143a2b', '#f3e9d2', '#ec7b3b', '#a5c4a0', '#081d15'],
    sky: ['#a9d2ea', '#16283f', '#ee4e2d', '#fdf7e8', '#f2b632'],
    lemon: ['#f4e04d', '#16171c', '#2456d6', '#ffffff', '#ee5532'],
    brick: ['#f0e4cf', '#8c2318', '#c93a22', '#d9b77c', '#2c211b'],
    dusk: ['#f0dcc4', '#2b1b3a', '#e2603a', '#f4b07c', '#4d8a94'],
    carbon: ['#141414', '#f2efe6', '#b7e63c', '#7d7d78', '#ffffff'],
  };
  SZ.palettes = Object.keys(sets);
  SZ.palette = function (name, R, jitter) {
    const j = jitter === undefined ? 1 : jitter, turn = R.r(-7, 7) * j;
    let [bg, ink, a, b, c] = sets[name].map((h, i) => (C.lum(h) > 0.93 ? h : C.shift(h, R.r(-0.012, 0.012) * j, R.r(-0.06, 0.06) * j, turn + R.r(-3, 3) * j)));
    if (C.contrast(bg, ink) < 6) ink = C.on(bg, ['#17130f', '#fffaf0'], 6);
    const p = { name, bg, ink, a, b, c, all: [bg, ink, a, b, c] };
    p.dark = p.all.slice().sort((x, y) => C.L(x) - C.L(y))[0];
    p.light = p.all.slice().sort((x, y) => C.L(y) - C.L(x))[0];
    p.isDark = C.L(bg) < 0.55;
    /* headline-size colour (3:1) and reading-size colour (4.5:1) on any ground */
    p.big = (g, ...prefer) => C.on(g, [...prefer, p.a, p.ink, p.light, p.dark], 3);
    p.small = (g, ...prefer) => C.on(g, [...prefer, p.ink, p.light, p.dark], 4.5);
    p.flip = () => { const q = SZ.palette(name, SZ.rng('x'), 0); return q; };
    return p;
  };
})();
