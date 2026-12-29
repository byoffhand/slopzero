/* Colour sets chosen to work together. A seed picks one, nudges it, and the guardrails keep it readable. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour;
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
    /* pale ground, ink, strong ground, two brights, then a second strong colour and a green for drawings */
    butter: ['#ffeba6', '#141414', '#2c55e0', '#e5386f', '#ffd02e', '#2c55e0', '#2f9e64'],
    ruby: ['#c9ecdb', '#141414', '#d62a45', '#d62a45', '#ffd23f', '#17805f', '#17805f'],
    violet: ['#e2d8fb', '#141414', '#6440dc', '#ff6596', '#ffdb4d', '#6440dc', '#2f9e74'],
    azure: ['#cbe5f9', '#141414', '#ffd12b', '#dd3047', '#ffd12b', '#2a66bd', '#2c8f5c'],
    blush: ['#ffcfe0', '#141414', '#14764a', '#e0315f', '#ffd23f', '#14764a', '#14764a'],
    aqua: ['#bfeae6', '#141414', '#a51f66', '#e0407f', '#ffd23f', '#127274', '#2f8f5b'],
    limeade: ['#e3f3ab', '#141414', '#5a2fc2', '#e8356d', '#ffd23f', '#157a5c', '#2f9150'],
    navy: ['#dfe6f2', '#141414', '#1d2f6b', '#e5386f', '#ffd02e', '#2a66bd', '#2c8f5c'],
    teal: ['#ffe0ea', '#141414', '#0f7377', '#dd2f63', '#ffd23f', '#0f7377', '#2f8f5b'],
  };
  SZ.palettes = Object.keys(sets);
  /* muted sets for a solemn message; outside the list above, so no other poster can land on them */
  SZ.quiet = ['dew', 'evening', 'fog', 'fern', 'iris'];
  Object.assign(sets, {
    dew: ['#dfe4dc', '#26322d', '#5e7a6c', '#f6f4ec', '#b59a6a'],
    evening: ['#232b3a', '#efe9dc', '#c9b27c', '#7f93ab', '#151a25'],
    fog: ['#e4e2dc', '#2a2c33', '#5f7088', '#f7f5ef', '#a89a86'],
    fern: ['#26382f', '#f0ebdd', '#c7b98a', '#8ea892', '#17241d'],
    iris: ['#ddd9e6', '#2a2638', '#6d6390', '#f7f4ee', '#b39b78'],
  });
  /* flat, plain colours for the minimal styles; also outside the shared list */
  SZ.flat = [
    'chalk',
    'cement',
    'rosy',
    'sunlit',
    'signal',
    'harbour',
    'coal',
    'birch',
    'conifer',
    'breeze',
    'daybreak',
    'afterglow',
    'lateshow',
    'orchard',
    'primary',
    'ember',
    'daybreak',
    'mauve',
    'coral',
    'record',
    'neon',
  ];
  Object.assign(sets, {
    chalk: ['#f4f1ea', '#161616', '#e2432a', '#f2b632', '#2456d6'],
    cement: ['#cfcec9', '#141414', '#1d7a4c', '#f6f3ec', '#e2583a'],
    rosy: ['#f7b9cf', '#141414', '#dd3526', '#23664f', '#ffd84a'],
    sunlit: ['#ffcf33', '#141414', '#dd3b22', '#ffffff', '#2456d6'],
    signal: ['#e8452f', '#141414', '#f9ecdb', '#f7b9cf', '#141414'],
    harbour: ['#2148c7', '#ffffff', '#ffcf33', '#f7b9cf', '#0f1f5c'],
    coal: ['#161616', '#f6f3ec', '#ff5a36', '#f2b632', '#8fb8e8'],
    birch: ['#ffffff', '#141414', '#2456d6', '#f7b9cf', '#e2432a'],
    conifer: ['#1f4d3a', '#f6f1e2', '#f2b632', '#f2a48c', '#0f2e22'],
    daybreak: ['#eef2fb', '#111a33', '#2f6bff', '#ffb08a', '#8fd0ff'],
    afterglow: ['#fff3ea', '#21130f', '#ff5f38', '#ffb0cf', '#ffc24a'],
    lateshow: ['#0e101b', '#f6f4ff', '#ff6a4d', '#5b7bff', '#ffb0d0'],
    orchard: ['#eef7e6', '#10261c', '#138a5e', '#c9ee5a', '#ff8a5c'],
    primary: ['#fdf7e4', '#0f1830', '#e44a45', '#0a7cc4', '#fcc52c'],
    ember: ['#e9e0d0', '#222222', '#dd452b', '#fba824', '#3f7d78'],
    mauve: ['#e6d6c4', '#171414', '#7a6fb4', '#e0673f', '#e9b93f'],
    coral: ['#ff5c58', '#1a1f1d', '#fff4ea', '#ffc23d', '#1a1f1d'],
    record: ['#f8f1e4', '#04293a', '#ef3a24', '#048a9c', '#fbab10'],
    neon: ['#101c17', '#f0f8e8', '#f0106f', '#f0f8e8', '#ffb23e'],
    /* a pale ground, one dark shadow and bright tiles, for Block */
    crayon: ['#f0e4cc', '#1a171b', '#cc4738', '#f5c613', '#1a7bbf'],
    primer: ['#fffaeb', '#0b0b0b', '#dd2626', '#ffc82c', '#0063b8', '#41a8ac'],
    ribbon: ['#f9c4d2', '#1b1416', '#e2382a', '#fff6ea', '#2b6a50'],
    kite: ['#cfe2ee', '#122036', '#f0522d', '#fff8ea', '#f7b52c'],
    lantern: ['#17171c', '#f5edda', '#ef4a32', '#f6bd2c', '#3f8fd0'],
    sorbet: ['#dff0e2', '#12302a', '#ff7a55', '#f7c63c', '#2d7ff0'],
    taxi: ['#ffd75a', '#161414', '#e1402a', '#fffaf0', '#1f5fd0'],
    damson: ['#e9d9c6', '#2a1a3a', '#e2603a', '#8d7be0', '#f2b33c'],
    /* one ink on one paper, for Mono */
    inkPaper: ['#fdf8ec', '#1d1a1b', '#1d1a1b', '#fdf8ec', '#1d1a1b'],
    inkSnow: ['#ffffff', '#111111', '#111111', '#ffffff', '#111111'],
    inkAsh: ['#d9d7d0', '#171717', '#171717', '#d9d7d0', '#171717'],
    inkNight: ['#121212', '#f7f3e8', '#f7f3e8', '#121212', '#f7f3e8'],
    inkCobalt: ['#f4f1e6', '#1c33c4', '#1c33c4', '#f4f1e6', '#1c33c4'],
    inkBrick: ['#fbeee4', '#b8261b', '#b8261b', '#fbeee4', '#b8261b'],
    inkMoss: ['#eef2e2', '#1c4a34', '#1c4a34', '#eef2e2', '#1c4a34'],
    breeze: ['#b9d8ec', '#14213a', '#dd3b22', '#ffffff', '#2456d6'],
  });
  SZ.sets = sets;
  SZ.palette = function (name, R, jitter, own) {
    const j = own ? 0 : jitter === undefined ? 1 : jitter,
      turn = R.r(-7, 7) * j;
    let [bg, ink, a, b, c, d, g] = (own || sets[name]).map((h, i) =>
      C.lum(h) > 0.93 ? h : C.shift(h, R.r(-0.012, 0.012) * j, R.r(-0.06, 0.06) * j, turn + R.r(-3, 3) * j),
    );
    if (C.contrast(bg, ink) < (own && !SZ.tones.held ? 4.1 : 6)) ink = C.on(bg, ['#17130f', '#fffaf0'], 6);
    const p = { name, bg, ink, a, b, c, d, g, all: [bg, ink, a, b, c] };
    p.dark = p.all.slice().sort((x, y) => C.L(x) - C.L(y))[0];
    p.light = p.all.slice().sort((x, y) => C.L(y) - C.L(x))[0];
    p.isDark = C.L(bg) < 0.55;
    /* headline-size colour (3:1) and reading-size colour (4.5:1) on any ground */
    p.big = (g, ...prefer) => C.on(g, [...prefer, p.a, p.ink, p.light, p.dark], 3);
    p.small = (g, ...prefer) => C.on(g, [...prefer, p.ink, p.light, p.dark], 4.5);
    p.flip = () => {
      const q = SZ.palette(name, SZ.rng('x'), 0, own);
      return q;
    };
    return p;
  };
})();
