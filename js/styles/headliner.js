/* Headliner: type as wide as the sheet, worked round one big drawing. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, S, O, B, G } = A;
  const { up, sheet, best, drawing, setOf, fresh } = SZ.kit;
  let W, H;
  SZ.onSheet((s) => ({ W, H } = s));

  const INK = '#15151a';
  const inks = (c) => ({ base: c.o1, shade: c.o2, light: c.o3 || C.mix(c.o1, '#ffffff', 0.5), accent: c.o4 });
  const strip = (d, y, c, sf, kick) => {
    const s = SZ.kit.details(d, {
      x: 34,
      w: W - 68,
      y,
      bold: sf,
      font: 'schibstedm',
      fill: c.ink,
      rule: 5,
      more: [...(kick && d.kicker ? [d.kicker] : []), ...d.support],
    });
    return s;
  };
  const slab = (d, font, o) => SZ.stack(up(d.title), { font, x: 34, y: 0, width: W - 68, maxLines: 3, ...o });
  /* the headline face, first in seeded order that fills the sheet */
  const layouts = {
    /* the last line crosses a disc bigger than the sheet, and changes colour as it does */
    bleed(d, c, R, sf) {
      const s = strip(d, 34, c, sf, true),
        top = s.y2 + 30,
        [, t] = best(['archivo', 'league', 'anton', 'bowlby'], R.type, (f) =>
          slab(d, f, { gap: 18, ratio: 2.2, maxH: Math.min(560, H * 0.42) }),
        ),
        last = t.items[t.items.length - 1],
        /* a small last line stays whole above the drawing, because letters that size can't change colour halfway and stay easy to read */
        small = last.y2 - last.y1 < 0.62 * Math.max(...t.items.map((i) => i.y2 - i.y1)),
        y1 = top + (small ? last.y2 + 22 : last.y1 - 14),
        r = Math.max(W * 0.5, Math.min(W * 0.62, (H - y1) * 0.64)),
        cy = y1 + r,
        cx = W * R.layout.minor.pick([0.56, 0.5, 0.44]),
        kind = drawing(R, ['ripple', 'simmer', 'swell', 'sway', 'turned'], ['gather']);
      const ds = t.items.map((i) => i.d).join(''),
        id = SZ.id(),
        art = G(
          `translate(${n(cx)} ${n(cy)}) rotate(${n(R.art.r(-16, 24))}) scale(${n((r / 200) * 1000) / 1000})`,
          SZ.forms[kind](inks(c)),
        );
      /* a solid cap behind the crossing line, so rings never run through the letters */
      return sheet(
        c.bg,
        G(`translate(0 ${n(top)})`, P(ds, c.hot || c.t)) +
          `<clipPath id="${id}"><path d="${A.cd(cx, cy, r)}"/></clipPath><g clip-path="url(#${id})">${art}${small ? '' : B(0, 0, W, top + last.y2 + 24, c.o2)}${G(`translate(0 ${n(top)})`, P(ds, c.t2))}</g>` +
          s.svg +
          A.wear(R.art, c.bg, 180),
      );
    },
    /* two flat colours meet, and one whole drawing sits across the join */
    seam(d, c, R, sf) {
      const s = strip(d, 0, c, sf, true),
        fy = H - 34 - s.y2,
        [, t] = best(['archivo', 'league', 'anton', 'sofia'], R.type, (f) =>
          slab(d, f, { gap: 16, ratio: 2.2, maxH: H * 0.36 }),
        ),
        top = 34,
        th = t.y2 - t.items[0].y1,
        y1 = top + th + 34,
        y2 = fy - 34,
        kind = drawing(R, ['gather', 'swell', 'turned', 'ripple', 'simmer', 'sway']),
        r = Math.min((y2 - y1) / 2, W * 0.46) * (kind === 'turned' ? 0.92 : 1),
        cy = (y1 + y2) / 2,
        cx = W / 2,
        q = c.seam,
        tt = C.on(q, [c.t, c.ink, c.o2], 3.2);
      return sheet(
        c.bg,
        B(0, 0, W, cy, q) +
          G(
            `translate(${n(cx)} ${n(cy)}) rotate(${n(R.art.r(6, 16))}) scale(${n(r / 200)})`,
            SZ.forms[kind](inks(c)),
          ) +
          G(`translate(0 ${n(top - t.items[0].y1)})`, P(t.items.map((i) => i.d).join(''), tt)) +
          G(`translate(0 ${n(fy)})`, s.svg) +
          A.wear(R.art, c.bg, 160),
      );
    },
    /* the headline climbs the side of the sheet */
    upright(d, c, R, sf) {
      const [, t] = best(['anton', 'league', 'archivo', 'sofia'], R.type, (f) =>
          SZ.stack(up(d.title), {
            font: f,
            x: 0,
            y: 0,
            width: H - 68,
            maxH: W * 0.46,
            maxLines: 3,
            gap: 20,
            ratio: 1.9,
          }),
        ),
        tw = t.y2,
        x = 34 + tw + 34,
        w = W - 34 - x,
        blocks = [
          [d.kicker ? [d.kicker] : [], 32],
          [d.support, 32],
          [d.when, 40],
          [d.where, 40],
          [d.fine, 30],
        ].filter((q) => q[0].length);
      const draw = (k) => {
        let y = 0,
          g = '';
        for (const [q, z] of blocks) {
          const p = SZ.para(q, { font: sf, size: z * k, x, y: y + 17, width: w, lead: 1.16, fill: c.ink });
          g += B(x, y, w, 5, c.ink) + p.svg;
          y = p.y2 + 18;
        }
        return { svg: g, y };
      };
      let k = SZ.near,
        b = draw(k);
      while (b.y > H * 0.6 && k > 0.7) b = draw((k -= 0.05));
      const y1 = H - 16 - b.y,
        kind = drawing(R, ['swell', 'ripple', 'gather', 'turned', 'simmer', 'sway']),
        r = Math.min(W * 0.445, (y1 - 24) * (kind === 'turned' ? 0.47 : 0.5)),
        cx = Math.max(W - 60, x + r * (kind === 'turned' ? 0.9 : 1) - 14),
        cy = kind === 'swell' || kind === 'ripple' || kind === 'simmer' ? y1 - 24 - r : (y1 - 24) / 2 - 6;
      return sheet(
        c.bg,
        G(
          `translate(${n(cx)} ${n(cy)}) rotate(${n(R.art.r(10, 26))}) scale(${n((r / 200) * 100) / 100})`,
          SZ.forms[kind](inks(c)),
        ) +
          G(`translate(34 ${H - 34}) rotate(-90)`, P(t.items.map((i) => i.d).join(''), c.t)) +
          G(`translate(0 ${n(y1)})`, b.svg) +
          A.wear(R.art, c.bg, 180),
      );
    },
  };
  /* t: headline, hot: headline beside a disc of its own colour, t2: headline where it crosses the drawing, o1 to o4: the drawing, seam: the upper field when two colours meet */
  const bills = [
    {
      bg: '#f0e7d6',
      ink: INK,
      t: '#e23d28',
      t2: '#f0e7d6',
      o1: '#f0e7d6',
      o2: INK,
      o4: '#e23d28',
      seam: '#f2c12e',
    },
    {
      bg: '#f2c12e',
      ink: INK,
      t: INK,
      hot: '#2347a8',
      t2: '#fff3df',
      o1: '#f7efdc',
      o2: INK,
      o3: '#ffffff',
      o4: '#f2a7b8',
      seam: '#e4502e',
    },
    {
      bg: '#2440c8',
      ink: '#f6efe0',
      t: '#f6efe0',
      t2: '#ffcf3a',
      o1: '#ff8fa8',
      o2: '#10143a',
      o4: '#f6efe0',
      seam: '#ffcf3a',
    },
    {
      bg: '#f4b62c',
      ink: '#1a1412',
      t: '#1a1412',
      hot: '#b92a16',
      t2: '#fff3df',
      o1: '#f4b62c',
      o2: '#1a1412',
      o3: '#fff3df',
      o4: '#e8462c',
      seam: '#fff3df',
    },
    {
      bg: '#f3ecdf',
      ink: '#12372a',
      t: '#12372a',
      hot: '#c93a22',
      t2: '#f3ecdf',
      o1: '#fdf6e6',
      o2: '#12372a',
      o4: '#e4502e',
      seam: '#f5a8b8',
    },
    {
      bg: '#ddd3f3',
      ink: '#1c1440',
      t: '#1c1440',
      hot: '#5b36c4',
      t2: '#fff6ea',
      o1: '#ffd0a8',
      o2: '#1c1440',
      o3: '#fff6ea',
      o4: '#ff6a3d',
      seam: '#ffd45c',
    },
    {
      bg: '#e2452b',
      ink: '#fff1dc',
      t: '#fff1dc',
      t2: '#ffc93c',
      o1: '#ffc93c',
      o2: '#1c0f12',
      o3: '#fff1dc',
      o4: '#f7a8b4',
      seam: '#1f4fbf',
    },
    {
      bg: '#bfe0d2',
      ink: '#132a3a',
      t: '#132a3a',
      hot: '#c03a20',
      t2: '#fdf6e6',
      o1: '#fdf6e6',
      o2: '#132a3a',
      o4: '#ef5a3c',
      seam: '#f4b93a',
    },
    {
      bg: '#16161b',
      ink: '#f6efe0',
      t: '#f6efe0',
      t2: '#f6efe0',
      o1: '#f6efe0',
      o2: '#2a1f5c',
      o4: '#ff6b43',
      seam: '#ffcf3a',
    },
    {
      bg: '#f7b7c3',
      ink: '#3a0f1e',
      t: '#c4242f',
      t2: '#ffe9d6',
      o1: '#ffe9d6',
      o2: '#3a0f1e',
      o4: '#e2452b',
      seam: '#ffd45c',
    },
    /* secondaries and deeper shades */
    {
      bg: '#e9e2c8',
      ink: '#23291a',
      t: '#23291a',
      hot: '#7a5a12',
      t2: '#f6efd8',
      o1: '#c9b458',
      o2: '#23291a',
      o3: '#f6efd8',
      o4: '#c4622d',
      seam: '#8f9a4e',
    },
    {
      bg: '#f3e4d0',
      ink: '#10383c',
      t: '#10383c',
      hot: '#a8431f',
      t2: '#fdeedb',
      o1: '#f0a66a',
      o2: '#10383c',
      o3: '#fdeedb',
      o4: '#d8653a',
      seam: '#4f9a94',
    },
    {
      bg: '#ecd0c4',
      ink: '#3d1733',
      t: '#3d1733',
      hot: '#8f2f4a',
      t2: '#ffe9da',
      o1: '#e88f6a',
      o2: '#3d1733',
      o3: '#ffe9da',
      o4: '#b8456a',
      seam: '#b98aa8',
    },
    {
      bg: '#a63f22',
      ink: '#fdeed6',
      t: '#fdeed6',
      t2: '#f4c27a',
      o1: '#f4c27a',
      o2: '#3a1410',
      o3: '#fdeed6',
      o4: '#e88a4a',
      seam: '#6e2418',
    },
    {
      bg: '#c8d3d4',
      ink: '#1e2f3f',
      t: '#1e2f3f',
      hot: '#8a3d2a',
      t2: '#f5efe2',
      o1: '#e8c9a0',
      o2: '#1e2f3f',
      o3: '#f5efe2',
      o4: '#c96a4a',
      seam: '#7f9bab',
    },
    {
      bg: '#f08a3c',
      ink: '#2a1433',
      t: '#2a1433',
      t2: '#ffe6c4',
      o1: '#ffd9a8',
      o2: '#2a1433',
      o3: '#fff1dd',
      o4: '#7f5ab0',
      seam: '#f7b98a',
    },
  ];

  const NAMES = {
    bleed: 'Headline over the picture',
    upright: 'Headline up the side',
    seam: 'Picture across two colours',
  };
  const named = (k) => {
    SZ.note('layout', NAMES[k], k);
    return k;
  };

  SZ.styles.headliner = {
    name: 'Headliner',
    fits: true,
    palettes: ['tomato'],
    make(d, _, p, cast) {
      const R = fresh(cast);
      return layouts[named(R.layout.pick(['bleed', 'upright', 'bleed', 'upright', 'seam', 'seam']))](
        d,
        setOf(R, bills),
        R,
        'schibsted',
      );
    },
  };
})();
