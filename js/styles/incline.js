/* Incline: everything sits on one slope, with extruded slab letters. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, S, B, G } = A;
  const { up, lines, row, sheet } = SZ.kit;
  let W, H, X, Y;
  SZ.onSheet((s) => ({ W, H, X, Y } = s));

  const layouts = {};
  /* a true solid shadow: every edge of the letter is swept along one line, so its sides are straight, never stepped */
  const sweep = (it, dx, dy, f) => {
    let d = '',
      px = 0,
      py = 0,
      sx = 0,
      sy = 0;
    const quad = (x, y) => {
      if (Math.hypot(x - px, y - py) < 0.01) return;
      const cr = (x - px) * dy - (y - py) * dx,
        a = [
          [px, py],
          [x, y],
          [x + dx, y + dy],
          [px + dx, py + dy],
        ];
      if (cr < 0) a.reverse();
      d += 'M' + a.map((q) => n(q[0]) + ' ' + n(q[1])).join('L') + 'Z';
    };
    for (const c of SZ.dice(it.cmds, 5)) {
      if (c.type === 'M') {
        sx = c.x;
        sy = c.y;
      } else if (c.type === 'Z') quad(sx, sy);
      else quad(c.x, c.y);
      if (c.type === 'Z') {
        px = sx;
        py = sy;
      } else {
        px = c.x;
        py = c.y;
      }
    }
    return (
      P(d, f, `stroke="${f}" stroke-width="3.6" stroke-linejoin="round"`) +
      G(
        `translate(${n(dx)} ${n(dy)})`,
        P(it.d, f, `stroke="${f}" stroke-width="3.6" stroke-linejoin="round"`),
      )
    );
  };
  /* the letters' paper, edge and shading, chosen so every letter keeps its shape on any ground */
  const relief = (p, bg, ink) => {
    const strong = C.chroma(bg) > 0.04,
      paper = strong ? C.mix(p.light, '#ffffff', 0.55) : bg,
      edge = strong && C.contrast(ink, paper) < 4.5 ? p.dark : ink,
      all = [p.a, p.c, p.b, bg];
    return {
      paper,
      edge,
      shade:
        all.find((c) => C.contrast(c, edge) > 1.9 && C.contrast(c, paper) > 1.45) || C.mix(paper, edge, 0.3),
    };
  };
  const LETTERING = ['Lined letters', 'Dotted letters', 'Fading letters'];
  const filler = (R, shade) => {
    const face = R.art.i(0, 2);
    SZ.note('art', face ? LETTERING[face] : 'Plain letters');
    return (it) => {
      const b = [it.x1, it.y1, it.w, it.h],
        f = Math.min(1.15, Math.max(0.6, it.h / 190));
      if (face === 0) return '';
      if (face === 1) return A.dots(b, 8.5 * f, 0.6, (x, yy) => Math.max(0, yy - 0.22) * 0.85, shade);
      let q = '';
      const N = 13;
      for (let i = 0; i < N; i++) {
        const st = it.h / N;
        q += B(it.x1, it.y1 + i * st + st * (1 - i / N) * 0.6, it.w, st * (0.12 + (i / N) * 0.5), shade);
      }
      return q;
    };
  };
  const faced = (d, it, c, fill) => {
    const small = it.h < 95;
    return (
      P(d, c.paper) +
      (small
        ? ''
        : A.clip(d, fill(it) + S(d, c.paper, Math.min(11, it.h * 0.06), 'stroke-linejoin="miter"'))) +
      S(d, c.edge, small ? 2.6 : 3.6, 'stroke-linejoin="round"')
    );
  };
  const incFonts = ['alfa', 'holtwood', 'ultra', 'bowlby', 'anton'];
  const factRows = (L, y, o) => {
    let g = '';
    [
      [L.support.map(up), 36, 0],
      [L.when.map(up), 50, 1],
      [L.where.map(up), 46, 1],
      [L.fine.map(up), 34, 0],
    ].forEach(([q, size, hot]) => {
      if (!q.length) return;
      const s = row(q, {
        font: o.sf,
        size,
        wrap: true,
        x: o.x,
        y: y + SZ.capH(o.sf, size),
        anchor: o.anchor || 'l',
        maxW: o.w,
        fill: hot ? o.hot : o.ink,
      });
      g += s.svg;
      y = s.y2 + 17;
    });
    return { svg: g, y: y - 17 };
  };
  const inkset = (bg, p) => {
    const l = [p.a, p.c, p.b, p.ink].filter((c, i, a) => C.contrast(c, bg) > 1.3 && a.indexOf(c) === i);
    /* chosen colours can all sit close to the background, so tones of the ink stand in */
    for (const t of [0.35, 0.6])
      if (SZ.tones.now && l.filter((c) => c !== p.ink).length < 2) l.push(C.mix(p.ink, bg, t));
    return l;
  };

  /* the whole sheet leans: broad flat stripes run off every edge */
  layouts.sweep = function (d, R, p) {
    const L = lines(d),
      bg = p.bg,
      ink = p.ink,
      c = relief(p, bg, ink),
      dir = R.layout.chance(0.5) ? -1 : 1,
      k = R.layout.r(0.26, 0.34) * dir,
      tf = R.type.pick(incFonts),
      sf = R.type.pick(['league', 'barlow', 'sofia']),
      cx = W / 2,
      M = 56,
      fill = filler(R, c.shade);
    const t = SZ.stack(up(d.title), {
      font: tf,
      x: M,
      y: 0,
      width: W - 2 * M - 26,
      maxH: 470 * Y,
      maxLines: 3,
      gap: 40,
      track: 0.012,
      ratio: 1.9,
    });
    let title = '';
    const deep = 14,
      sx = -dir;
    for (const it of t.items) {
      title += sweep(it, 24 * sx, 15, c.edge) + faced(it.d, it, c, fill);
    }
    const f = factRows(L, t.y2 + 44, {
        sf,
        x: M + 4,
        w: W - 2 * M - 20,
        ink,
        hot: p.splash ? ink : C.on(bg, [p.a, p.c, ink], SZ.clear),
      }),
      kh = d.kicker ? 66 : 0,
      kick = d.kicker
        ? T(up(d.kicker), {
            font: sf,
            size: 42,
            x: M + 4,
            y: -30,
            fill: C.on(bg, [p.a, p.c, ink], SZ.clear),
            maxW: W - 2 * M,
          }).svg
        : '';
    const h = f.y,
      y0 = H / 2 - h / 2 + kh / 2,
      all = inkset(bg, p).filter((v) => v !== ink),
      hot = all
        .slice()
        .sort((a, b) => C.chroma(b) - C.chroma(a))
        .slice(0, 2),
      corner = p.splash || R.colour.pick(hot),
      cols = all.filter((v) => v !== corner),
      seq = [cols[0], cols[1 % cols.length], ink, corner];
    const bands = (y, s) => {
      let o = '',
        q = y;
      [16, 26, 38].forEach((w, i) => {
        o += B(-60, s > 0 ? q : q - w, W + 120, w, seq[i]);
        q += s * (w + 13);
      });
      return o + B(-60, s > 0 ? q : q - 1500, W + 120, 1500, seq[3]);
    };
    return sheet(
      bg,
      G(
        `matrix(1 ${n(k * 1000) / 1000} 0 1 0 ${n(-k * cx)})`,
        bands(y0 - kh - 62, -1) + bands(y0 + h + 58, 1) + G(`translate(0 ${n(y0)})`, kick + title + f.svg),
      ),
    );
  };

  /* a framed panel of fine stripes and a headline, all on one slope, over a level footer for the facts */
  layouts.panel = function (d, R, p) {
    const L = lines(d),
      bg = p.bg,
      ink = p.ink,
      c = relief(p, bg, ink),
      k = R.layout.r(0.24, 0.32) * (R.layout.chance(0.7) ? -1 : 1),
      tf = R.type.pick(incFonts),
      sf = R.type.pick(['league', 'barlow', 'sofia']),
      cx = W / 2,
      M = 64,
      acc = p.splash ? ink : C.on(bg, [p.a, p.c, p.b], 2),
      hot = p.splash ? ink : C.on(bg, [p.a, p.c, ink], SZ.clear),
      fill = filler(R, c.shade),
      dir = k < 0 ? 1 : -1;
    /* the splash fills the letters, as if from a second pass through the press */
    if (p.splash) Object.assign(c, { paper: p.splash, edge: C.on(p.splash, [p.dark], 1) });
    const f = factRows(L, 0, { sf, x: cx, anchor: 'm', w: W - 2 * M - 10, ink, hot }),
      fy = H - 74 - f.y,
      bot = fy - 34,
      top = 26,
      kh = d.kicker ? 58 : 0;
    const t = SZ.stack(up(d.title), {
      font: tf,
      x: cx,
      anchor: 'm',
      y: 0,
      width: W - 2 * M - 10,
      maxH: Math.min(470 * Y, (bot - top) * 0.62),
      maxLines: 3,
      gap: 44,
      track: 0.012,
      ratio: 1.9,
    });
    let title = '';
    for (const it of t.items) {
      title += sweep(it, 22 * dir, 15, c.edge) + faced(it.d, it, c, fill);
    }
    const y0 = (top + bot) / 2 - (t.y2 - kh) / 2,
      two = R.art.chance(0.5),
      reach = Math.abs(k) * cx,
      N = Math.ceil((Math.max(y0, bot - y0 - t.y2) + reach) / 15) + 1;
    let b = '';
    for (let i = 0; i < N; i++) {
      const w = Math.min(11.5, 1.8 + i * 0.62),
        col = two && i % 4 === 3 ? ink : acc;
      b +=
        B(-20, y0 - 38 - kh - i * 15 - w, W + 40, w, col) + B(-20, y0 + t.y2 + 54 + i * 15, W + 40, w, col);
    }
    const kick = d.kicker
      ? T(up(d.kicker), {
          font: sf,
          size: 40,
          x: t.x1,
          y: y0 - 28,
          maxW: t.x2 - t.x1,
          track: 0.02,
          fill: hot,
        }).svg
      : '';
    return sheet(
      bg,
      A.clip(
        `M26 26H${W - 26}V${n(bot)}H26Z`,
        G(
          `matrix(1 ${n(k * 1000) / 1000} 0 1 0 ${n(-k * cx)})`,
          b + kick + G(`translate(0 ${n(y0)})`, title),
        ),
      ) +
        B(26, bot, W - 52, 5, ink) +
        G(`translate(0 ${n(fy)})`, f.svg) +
        S(`M26 26H${W - 26}V${H - 26}H26Z`, ink, 5),
    );
  };

  const COLOUR = ['slopeRally', 'slopeNavy', 'slopeForest', 'slopeRace', 'slopeSky', 'slopeSand'];
  SZ.styles.incline = {
    name: 'Incline',
    /* mostly in colour, sometimes in one ink, sometimes in one ink with a splash of a second */
    palettes: [
      ...[...COLOUR, ...COLOUR],
      ...['slopeInk', 'slopeCoal', 'slopeInk', 'slopeCoal'],
      ...['splashRed', 'splashGold', 'splashTeal', 'splashPink', 'splashCoal'],
    ],
    more: ['cyanotype', 'bone', 'linen', 'lemon', 'mint', 'mustard', 'lilac'],
    make(d, R, p) {
      const kind = R.layout.pick(['panel', 'sweep']);
      SZ.note('layout', { sweep: 'Stripes off the edges', panel: 'Framed panel' }[kind]);
      p.splash = !SZ.tones.now && /^splash/.test(p.name) ? p.a : null;
      return layouts[kind](d, R, p);
    },
  };
})();
