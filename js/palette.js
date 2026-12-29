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
  /* the fixed sets each style is known by */
  Object.assign(sets, {
    /* strong primaries on paper, for Block's heavy capitals and Overprint's montage */
    posterWhite: ['#f5f2ea', '#121212', '#d9281e', '#f7c600', '#15479e'],
    posterCream: ['#ecdfc4', '#17140f', '#c9331f', '#e6a51c', '#1d4f8f'],
    posterRed: ['#d2321f', '#14110f', '#f3e7cc', '#f2b51d', '#f3e7cc'],
    posterYellow: ['#f3bf1f', '#141210', '#cf2f1e', '#f6ecd4', '#17489a'],
    posterGrey: ['#cdc9bd', '#151412', '#cf2f1e', '#f4efe2', '#1b4b93'],
    montage: ['#f6efdf', '#17150f', '#d8301f', '#1f58a8', '#f2b81f'],
    /* black and one colour, for Block's shapes */
    onePaper: ['#f4f0e6', '#141414', '#e0401f', '#e0401f', '#e0401f'],
    oneBlue: ['#f4f0e6', '#141414', '#1f56b5', '#1f56b5', '#1f56b5'],
    oneMustard: ['#ebe4d2', '#1a1a1a', '#e2a21a', '#e2a21a', '#e2a21a'],
    oneGreen: ['#eeeae0', '#16211c', '#1c7a55', '#1c7a55', '#1c7a55'],
    oneNight: ['#171717', '#f3eee2', '#ef5a2a', '#ef5a2a', '#ef5a2a'],
    /* Folk */
    folkMarigold: ['#eeb13c', '#231a14', '#c23a22', '#f8ead0', '#2f5d50'],
    folkFir: ['#123c30', '#f8edd6', '#ee7f3c', '#f0b94a', '#8fc0a0'],
    folkLinen: ['#f3eadb', '#25324d', '#d9542b', '#eab444', '#4f8a6d'],
    folkDelft: ['#20418f', '#f8eed8', '#f0b43c', '#d9452b', '#8fc0dc'],
    folkBarn: ['#b23325', '#fbeed6', '#f4bd48', '#1f2f52', '#f4bd48'],
    folkRose: ['#f3cdc2', '#4a1a2c', '#c9372c', '#2f6b52', '#fff4e6'],
    folkMoss: ['#dfe0b8', '#23392b', '#c8452a', '#e0a030', '#fff8e6'],
    folkPlum: ['#43213f', '#fae9d2', '#f09a4a', '#e2607a', '#8fb8a8'],
    /* Overprint */
    printMeadow: ['#f7f1e0', '#1e2b25', '#e9a13a', '#5fa777', '#e58a9a'],
    printDusk: ['#f8ece2', '#2a1a38', '#e8754f', '#8d7fd0', '#f3b94f'],
    printCoast: ['#f1f3ea', '#14304a', '#f2805f', '#46a6b5', '#e6ac35'],
    printBerry: ['#fbeeea', '#3a1026', '#d8416f', '#f2a33c', '#7fb8c9'],
    printMoss: ['#f3efdc', '#26301c', '#a9b03f', '#d9703f', '#5e9aa0'],
    printLilac: ['#f5f0f7', '#23204a', '#a58be0', '#f28b5c', '#7cc3a2'],
    printBazaar: ['#efe2cd', '#2c211b', '#cf3726', '#00c48a', '#cf3726'],
    /* Glow */
    glowInk: ['#141a3c', '#fbf1de', '#ff7a4d', '#f4a7c3', '#3a4fc4'],
    glowPlum: ['#35123f', '#fdebd3', '#ff8a5c', '#ffc27a', '#8a3f9e'],
    glowPine: ['#0f3a2e', '#f8f0da', '#ffd25a', '#f39ab0', '#1f7a5c'],
    glowCream: ['#f8ecd9', '#2a1220', '#e23b2a', '#f08a2c', '#f6c6b4'],
    glowPink: ['#fbd3d6', '#3a0d22', '#c81e4a', '#f0652f', '#f7b0a0'],
    glowSky: ['#bfe0f2', '#10223c', '#e8452a', '#2347b8', '#8fc4e6'],
    /* Incline: in colour, in one ink, and in one ink with a splash */
    slopeRally: ['#f3e6c8', '#1f1a17', '#d9432a', '#2f7f86', '#f0a830'],
    slopeNavy: ['#16264a', '#fff3da', '#f2553c', '#f7b733', '#6fb7c9'],
    slopeForest: ['#1d4a3c', '#fff0d2', '#f2a32e', '#e9613a', '#9cc5a1'],
    slopeRace: ['#c62f26', '#fff4df', '#f7c54a', '#1b2140', '#f7c54a'],
    slopeSky: ['#9fd0d8', '#14263d', '#e8502f', '#fff3dc', '#f5b93a'],
    slopeSand: ['#e9d7ae', '#1b2f5b', '#d8442e', '#e6a02e', '#3f7fb8'],
    slopeInk: ['#f3ead6', '#1d1a1a', '#1d1a1a', '#8d857a', '#b9b0a0'],
    slopeCoal: ['#1b1a1c', '#f3ead6', '#f3ead6', '#8d857a', '#6a645d'],
    splashRed: ['#f3ead6', '#1d1a1a', '#e0402a', '#1d1a1a', '#8d857a'],
    splashGold: ['#f3ead6', '#1d1a1a', '#eba31c', '#1d1a1a', '#8d857a'],
    splashTeal: ['#f3ead6', '#1d1a1a', '#1f8f8a', '#1d1a1a', '#8d857a'],
    splashPink: ['#f3ead6', '#1d1a1a', '#ee5f92', '#1d1a1a', '#8d857a'],
    splashCoal: ['#1b1a1c', '#f3ead6', '#f0562f', '#f3ead6', '#8d857a'],
    /* Sticker and Slap */
    stickSky: ['#cfe8f3', '#17181c', '#1f5fbf', '#e2403a', '#ffc928', '#1f5fbf', '#3a9a55'],
    stickTomato: ['#ffe9c9', '#1a1512', '#d93a2b', '#d93a2b', '#ffc13b', '#1f6f6b', '#3f8f4f'],
    stickGrass: ['#fff1c9', '#16211a', '#2f8a57', '#e2503a', '#ffc928', '#2f6fb5', '#2f8a57'],
    stickGrape: ['#f0e2ff', '#1c1430', '#5b3bb5', '#f0527a', '#ffc93c', '#5b3bb5', '#3a9a6a'],
    stickSun: ['#fff6dc', '#171614', '#ffc233', '#d93a2b', '#ffc233', '#2456b8', '#2f8a57'],
    stickGum: ['#ffe0e8', '#1d1418', '#ee6c95', '#c72c56', '#ffce4a', '#1f7f86', '#2f8a57'],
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
