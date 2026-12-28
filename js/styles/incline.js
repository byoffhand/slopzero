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
  /* stripes above and below the headline */
  layouts.first = function (d, R, p) {
    const L = lines(d),
      bg = p.bg,
      ink = p.ink,
      acc = C.on(bg, [p.a, p.c, p.b], 2),
      k = R.layout.r(0.3, 0.42) * Math.min(1, (H / W) * 0.75) * (R.layout.chance(0.75) ? -1 : 1),
      tf = R.type.pick(['alfa', 'holtwood', 'ultra', 'bowlby', 'anton']),
      sf = R.type.pick(['league', 'barlow', 'sofia']);
    const cx = W / 2,
      sk = `matrix(1 ${n(k * 100) / 100} 0 1 0 ${n(-k * cx)})`;
    const t = SZ.stack(up(d.title), {
      font: tf,
      x: 78,
      y: 0,
      width: 720 + X,
      maxH: 380 * Y,
      maxLines: 3,
      gap: 52,
      track: 0.015,
      ratio: 1.8,
    });
    let below = '',
      y = t.y2 + 42;
    const sup = L.support.length
      ? SZ.para([L.support.map(up).join(' / ')], {
          font: L.support.join(' / ').length > 62 ? sf : tf === 'anton' ? 'alfa' : tf,
          size: 34,
          x: 78,
          y: t.y2 + 46,
          width: 740 + X,
          fill: ink,
        })
      : null;
    if (sup) {
      below += sup.svg;
      y = sup.y2 + 26;
    }
    [L.when, L.where].forEach((q) => {
      if (q.length) {
        const s = row(q.map(up), {
          font: sf,
          size: 45,
          wrap: true,
          x: 78,
          y: y + SZ.capH(sf, 45),
          maxW: 740 + X,
          fill: C.on(bg, [acc, ink], SZ.clear),
        });
        below += s.svg;
        y = s.y2 + 15;
      }
    });
    if (L.fine.length) {
      const s = row(L.fine.map(up), {
        font: sf,
        size: 30,
        wrap: true,
        x: 78,
        y: y + SZ.capH(sf, 30) + 2,
        maxW: 740 + X,
        fill: ink,
      });
      below += s.svg;
      y = s.y2;
    }
    const hh = y,
      y0 = H * 0.5 - hh * 0.5 + 20;
    const face = R.art.i(0, 2);
    SZ.note('art', ['Lined letters', 'Dotted letters', 'Fading letters'][face]);
    const /* on a strong ground the letters turn pale so they stand clear of it, and their edge stays dark */
      strong = C.chroma(bg) > 0.04,
      paper = strong ? C.mix(p.light, '#ffffff', 0.55) : bg,
      edge =
        strong && C.contrast(ink, paper) < 4.5
          ? p.dark
          : ink /* the shading stays a colour, never the outline's, and stops short of the edge so every letter keeps its shape */,
      shade = strong
        ? C.on(
            paper,
            [acc, p.a, p.c, p.b, bg].filter((c) => C.contrast(c, edge) > 1.9 && C.contrast(c, paper) > 1.45),
            1.45,
          )
        : C.on(
            bg,
            [acc, p.a, p.c, p.b].filter((c) => C.contrast(c, ink) > 1.9 && C.contrast(c, bg) > 1.25),
            1.25,
          ) || C.mix(bg, ink, 0.3),
      fill = (it) => {
        const b = [it.x1, it.y1, it.w, it.h],
          fine = Math.min(1, Math.max(0.6, it.h / 190));
        if (face === 0) return A.lines(b, 7.4 * fine, 1.1, 2.9 * fine, shade);
        if (face === 1) return A.dots(b, 8.5 * fine, 0.6, (x, yy) => Math.max(0, yy - 0.22) * 0.85, shade);
        let q = '';
        const N = 13;
        for (let i = 0; i < N; i++) {
          const st = it.h / N;
          q += B(it.x1, it.y1 + i * st + st * (1 - i / N) * 0.6, it.w, st * (0.12 + (i / N) * 0.5), shade);
        }
        return q;
      };
    const deep = R.layout.i(11, 16),
      dir = k < 0 ? 1 : -1;
    let title = '';
    for (const it of t.items) {
      let ex = '';
      const small = it.h < 105,
        dp = small ? 7 : deep;
      for (let i = dp; i > 0; i--) ex += `<use href="#ID" x="${n(i * 1.5 * dir)}" y="${n(i * 0.9)}"/>`;
      const id = SZ.id();
      title +=
        `<g fill="${edge}"><path id="${id}" d="${it.d}"/>${ex.replace(/ID/g, id)}</g>` +
        P(it.d, paper) +
        (small
          ? ''
          : A.clip(it.d, fill(it) + S(it.d, paper, Math.min(17, it.h * 0.085), 'stroke-linejoin="round"'))) +
        S(it.d, edge, small ? 2.6 : 3.4, 'stroke-linejoin="round"');
    }
    const kicker = d.kicker
      ? T(up(d.kicker), { font: sf, size: 40, x: 78, y: -30, fill: C.on(bg, [acc, ink], 3), maxW: 700 + X })
          .svg
      : '';
    /* bands of stripes that swell from hairline to bar */
    const two = R.art.chance(0.4),
      band = (yc, m, down) => {
        let q = '';
        const gap = 13;
        for (let i = 0; i < m; i++) {
          const t = down ? i / (m - 1) : 1 - i / (m - 1),
            w = 1.6 + t * 8.4;
          q += B(-10, yc + i * gap - w / 2, W + 20, w, two && i % 4 === (down ? 0 : m % 4) ? ink : acc);
        }
        return q;
      };
    const m = 17,
      upper = y0 - 210 - m * 13,
      lower = y0 + hh + 60;
    return sheet(
      bg,
      G(sk, band(upper, m, false) + band(lower, m, true)) +
        G(sk, G(`translate(0 ${n(y0)})`, kicker + title + below)) +
        S(`M22 22H${W - 22}V${H - 22}H22Z`, bg, 46) +
        S(`M26 26H${W - 26}V${H - 26}H26Z`, ink, 5),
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
    SZ.note('art', LETTERING[face]);
    return (it) => {
      const b = [it.x1, it.y1, it.w, it.h],
        f = Math.min(1.15, Math.max(0.6, it.h / 190));
      if (face === 0) return A.lines(b, 7.4 * f, 1.1, 2.9 * f, shade);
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
        : A.clip(d, fill(it) + S(d, c.paper, Math.min(17, it.h * 0.085), 'stroke-linejoin="round"'))) +
      S(d, c.edge, small ? 2.6 : 3.6, 'stroke-linejoin="round"')
    );
  };
  const incFonts = ['alfa', 'holtwood', 'ultra', 'bowlby', 'anton'];
  const factRows = (L, y, o) => {
    let g = '';
    [
      [L.support.length ? [L.support.map(up).join(' / ')] : [], 31, 0],
      [L.when.map(up), 45, 1],
      [L.where.map(up), 40, 1],
      [L.fine.map(up), 29, 0],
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
      const id = SZ.id();
      let ex = '';
      for (let i = deep; i > 0; i--) ex += `<use href="#${id}" x="${n(i * 1.6 * sx)}" y="${n(i)}"/>`;
      title += `<g fill="${c.edge}"><path id="${id}" d="${it.d}"/>${ex}</g>` + faced(it.d, it, c, fill);
    }
    const f = factRows(L, t.y2 + 44, {
        sf,
        x: M + 4,
        w: W - 2 * M - 20,
        ink,
        hot: C.on(bg, [p.a, p.c, ink], SZ.clear),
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
      corner = R.colour.pick(hot),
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
      acc = C.on(bg, [p.a, p.c, p.b], 2),
      hot = C.on(bg, [p.a, p.c, ink], SZ.clear),
      fill = filler(R, c.shade),
      dir = k < 0 ? 1 : -1;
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
      const id = SZ.id();
      let ex = '';
      for (let i = 14; i > 0; i--) ex += `<use href="#${id}" x="${n(i * 1.5 * dir)}" y="${n(i)}"/>`;
      title += `<g fill="${c.edge}"><path id="${id}" d="${it.d}"/>${ex}</g>` + faced(it.d, it, c, fill);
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

  /* the headline drops away below in coloured copies of itself, each step thinner than the last; every shadow falls the same way */
  layouts.echo = function (d, R, p) {
    const L = lines(d),
      bg = p.bg,
      ink = p.ink,
      c = relief(p, bg, ink),
      dir = R.layout.chance(0.5) ? -1 : 1,
      k = R.layout.r(0.2, 0.27) * dir,
      tf = R.type.pick(incFonts),
      sf = R.type.pick(['league', 'barlow', 'sofia']),
      cx = W / 2,
      M = 64,
      fill = filler(R, c.shade),
      hot = C.on(bg, [p.a, p.c, ink], SZ.clear);
    const t = SZ.stack(up(d.title), {
        font: tf,
        x: cx,
        anchor: 'm',
        y: 0,
        width: W - 2 * M,
        maxH: 400 * Y,
        maxLines: 3,
        gap: 30,
        track: 0.012,
        ratio: 1.9,
      }),
      f = factRows(L, 0, { sf, x: M, w: W - 2 * M - 10, ink, hot }),
      kick = d.kicker
        ? T(up(d.kicker), { font: sf, size: 42, x: M, y: 0, fill: hot, maxW: W - 2 * M })
        : null,
      kh = kick ? 74 : 0;
    /* as far as the sheet allows, but never so deep that the trail outweighs the words */
    const drop = Math.abs(k) * (W / 2 - M),
      free = H - 96 - drop * 2 - t.y2 - f.y - kh - 64,
      K = 7,
      reach = Math.max(90, Math.min(330 * Y, free, t.y2 * 0.95)),
      sum = (1 - 0.8 ** K) / 0.2,
      at = (i) => (reach * (1 - 0.8 ** i)) / 0.2 / sum;
    const ids = t.items.map(() => SZ.id()),
      cols = inkset(bg, p).filter((v) => v !== ink),
      set = [...cols, c.paper === bg ? ink : c.paper],
      last = ids.length - 1;
    let e = `<defs>${t.items.map((it, i) => `<path id="${ids[i]}" d="${it.d}"/>`).join('')}</defs>`;
    for (let i = K; i > 0; i--) {
      const col = i === 1 ? c.edge : set[(i - 2) % set.length];
      e += `<g fill="${col}" stroke="${col}" stroke-width="42" stroke-linejoin="round"><use href="#${ids[last]}" y="${n(at(i))}"/></g>`;
    }
    /* above the last line the shadow is all one dark, so no specks of colour show between the letters */
    e += `<g fill="${c.edge}" stroke="${c.edge}" stroke-width="36" stroke-linejoin="round">${ids.map((id, i) => [1, 2, 3].map((q) => `<use href="#${id}" y="${n((q / 3) * (i === last ? at(1) : 54))}"/>`).join('')).join('')}</g>`;
    e += `<g fill="${c.edge}" stroke="${c.edge}" stroke-width="30" stroke-linejoin="round">${ids.map((id) => `<use href="#${id}"/>`).join('')}</g>`;
    const all = kh + t.y2 + reach + 64 + f.y,
      /* a slope that falls to the right lifts the small print, so the block sits a little lower */
      y0 = (H - all) / 2 + kh + (k > 0 ? drop * 0.45 : 0);
    return sheet(
      bg,
      G(
        `matrix(1 ${n(k * 1000) / 1000} 0 1 0 ${n(-k * cx)})`,
        (kick ? G(`translate(0 ${n(y0 - 46)})`, kick.svg) : '') +
          G(`translate(0 ${n(y0)})`, e + t.items.map((it) => faced(it.d, it, c, fill)).join('')) +
          G(`translate(0 ${n(y0 + t.y2 + reach + 64)})`, f.svg),
      ),
    );
  };

  /* codes chosen by hand keep the layout they were chosen in; the trail is a loud idea, so it turns up only now and then */
  const kept = ['vlt9', 'kqpk'];
  SZ.styles.incline = {
    name: 'Incline',
    palettes: ['cyanotype', 'bone', 'linen', 'lemon', 'mint', 'mustard', 'sky', 'brick', 'lilac'],
    make(d, R0, p, cast) {
      const at = (seed) => (kept.includes(seed) ? 0 : SZ.rng(`${seed}:incline:new-pick`).f()),
        R = cast.streams((seed) => at(seed) < 0.1, R0),
        v = at(cast.seed('layout')),
        kind = v < 0.1 ? 'first' : v >= 0.16 && v < 0.26 ? 'echo' : v >= 0.26 && v < 0.52 ? 'sweep' : 'panel';
      SZ.note(
        'layout',
        {
          first: 'Stripes above and below',
          echo: 'Headline with a trail',
          sweep: 'Stripes off the edges',
          panel: 'Framed panel',
        }[kind],
        kind === 'first' ? kind : undefined,
      );
      return layouts[kind](d, R, p);
    },
  };
})();
