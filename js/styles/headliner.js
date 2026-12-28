/* Headliner: type as wide as the sheet, worked round one big drawing. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, S, O, B, G } = A;
  const { up, lines, sheet, cellSize, best, drawing, tint, fresh, isEarly } = SZ.kit;
  let W, H;
  SZ.onSheet((s) => ({ W, H } = s));

  const INK = '#15151a';
  const inks = (c) => ({ base: c.o1, shade: c.o2, light: c.o3 || C.mix(c.o1, '#ffffff', 0.5), accent: c.o4 });
  /* columns of facts; a long last column is split in two */
  const pull = (d, kick) => {
    const l = [...(kick && d.kicker ? [d.kicker] : []), ...d.support, ...d.fine],
      h = l.length > 4 ? Math.ceil(l.length / 2) : l.length;
    return [d.when, d.where, l.slice(0, h), l.slice(h)].filter((q) => q.length);
  };
  const strip = (cells, y, c, sf, most) => {
    if (!cells.length) return { svg: '', y2: y };
    const cw = (W - 68) / cells.length,
      draw = (z) => {
        let g = B(34, y, W - 68, 5, c.ink),
          y2 = y;
        cells.forEach((q, i) => {
          const s = SZ.para(q, {
            font: sf,
            size: z,
            x: 34 + i * cw,
            y: y + 18,
            width: cw - 22,
            lead: 1.24,
            fill: c.ink,
          });
          g += s.svg;
          y2 = Math.max(y2, s.y2);
        });
        return { svg: g, y2 };
      };
    let z = 24 * SZ.near,
      s = draw(z);
    while (s.y2 - y > most * SZ.near && z > 15 * SZ.near) s = draw(--z);
    return s;
  };
  const slab = (d, font, o) => SZ.stack(up(d.title), { font, x: 34, y: 0, width: W - 68, maxLines: 3, ...o });
  /* the headline face, first in seeded order that fills the sheet */
  const layouts = {
    /* the last line crosses a disc bigger than the sheet, and changes colour as it does */
    bleed(d, c, R, sf) {
      const s = strip(pull(d, true), 34, c, sf, H * 0.17),
        top = s.y2 + 30,
        [, t] = best(['archivo', 'league', 'anton', 'bowlby'], R.type, (f) =>
          slab(d, f, { gap: 18, ratio: 2.2, maxH: Math.min(560, H * 0.42) }),
        ),
        last = t.items[t.items.length - 1],
        y1 = top + last.y1 - 14,
        r = Math.max(W * 0.5, Math.min(W * 0.62, (H - y1) * 0.64)),
        cy = y1 + r,
        cx = W * R.layout.minor.pick([0.56, 0.5, 0.44]),
        kind = drawing(R, ['ripple', 'simmer', 'swell', 'sway']);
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
          `<clipPath id="${id}"><path d="${A.cd(cx, cy, r)}"/></clipPath><g clip-path="url(#${id})">${art}${B(0, 0, W, top + last.y2 + 24, c.o2)}${G(`translate(0 ${n(top)})`, P(ds, c.t2))}</g>` +
          s.svg +
          A.wear(R.art, c.bg, 340),
      );
    },
    /* one drawing cut into bands that slip sideways to let the headline through */
    slice(d, c, R, sf) {
      const cells = pull(d),
        s0 = strip(cells, 0, c, sf, H * 0.17),
        fy = H - 34 - s0.y2,
        [, t] = best(['anton', 'archivo', 'league', 'bowlby', 'sofia'], R.type, (f) =>
          slab(d, f, { gap: 0, ratio: 2.4, maxH: H * 0.36 }),
        ),
        L = t.items,
        gap = 16,
        th = L.reduce((a, i) => a + i.h, 0),
        k = L.length + 1,
        bh = (fy - (cells.length ? 30 : 0) - 34 - th - gap * 2 * L.length) / k;
      const kind = drawing(R, ['pluck', 'gather', 'swell', 'sway', 'simmer', 'ripple']),
        scale = Math.max(1.75 * (W / 900), Math.min(2.6 * (W / 900), (bh * k) / 400)),
        rot = R.art.r(8, 22),
        dir = R.layout.chance(0.5) ? 1 : -1,
        pic = SZ.forms[kind](inks(c));
      let y = 34,
        g = '',
        from = (-bh * k) / 2;
      for (let i = 0; i < k; i++) {
        g += A.clip(
          `M0 ${n(y)}H${W}V${n(y + bh)}H0Z`,
          B(0, y, W, bh, i % 2 ? c.p2 : c.p1) +
            G(
              `translate(${n(W / 2 + dir * [-70, 95, -50, 60][i % 4])} ${n(y - from)}) scale(${n(scale * 100) / 100}) rotate(${n(rot)})`,
              pic,
            ),
        );
        y += bh + gap;
        from += bh;
        if (i < L.length) {
          g += G(`translate(0 ${n(y - L[i].y1)})`, P(L[i].d, c.t));
          y += L[i].h + gap;
        }
      }
      if (d.kicker) {
        const z = T(up(d.kicker), { font: sf, size: 25, x: 34, y: 78, fill: c.bg, maxW: W - 200 });
        g += B(20, 50, z.x2 + 14 - 20, 42, c.t) + z.svg;
      }
      return sheet(c.bg, g + G(`translate(0 ${n(fy)})`, s0.svg) + A.wear(R.art, c.bg, 340));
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
          [d.kicker ? [d.kicker] : [], 30],
          [d.support, 27],
          [d.when, 36],
          [d.where, 30],
          [d.fine, 23],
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
      while (b.y > H * 0.55 && k > 0.55) b = draw((k -= 0.05));
      const y1 = H - 16 - b.y,
        r = Math.min(W * 0.445, (y1 - 24) * 0.52),
        kind = drawing(R, ['swell', 'ripple', 'gather', 'turned', 'simmer', 'sway']),
        cx = Math.max(W - 60, x + r * (kind === 'turned' ? 0.9 : 1) - 14),
        cy =
          kind === 'swell' || kind === 'ripple' || kind === 'simmer'
            ? y1 - 24 - r
            : Math.max(r * 0.98, y1 - 44 - r);
      return sheet(
        c.bg,
        G(
          `translate(${n(cx)} ${n(cy)}) rotate(${n(R.art.r(10, 26))}) scale(${n((r / 200) * 100) / 100})`,
          SZ.forms[kind](inks(c)),
        ) +
          G(`translate(34 ${H - 34}) rotate(-90)`, P(t.items.map((i) => i.d).join(''), c.t)) +
          G(`translate(0 ${n(y1)})`, b.svg) +
          A.wear(R.art, c.bg, 340),
      );
    },
  };
  /* t: headline, hot: headline beside a disc of its own colour, t2: headline where it crosses the drawing, o1 to o4: the drawing, p1 and p2: the bands */
  const bills = [
    {
      bg: '#f0e7d6',
      ink: INK,
      t: '#e23d28',
      t2: '#f0e7d6',
      o1: '#f0e7d6',
      o2: INK,
      o4: '#e23d28',
      p1: '#f2c12e',
      p2: '#8fb8e8',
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
      p1: '#e4502e',
      p2: '#2b59c3',
    },
    {
      bg: '#2440c8',
      ink: '#f6efe0',
      t: '#f6efe0',
      t2: '#ffcf3a',
      o1: '#ff8fa8',
      o2: '#10143a',
      o4: '#f6efe0',
      p1: '#ffcf3a',
      p2: '#e8492f',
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
      p1: '#fff3df',
      p2: '#f2a7b8',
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
      p1: '#f5a8b8',
      p2: '#f2c12e',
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
      p1: '#ffd45c',
      p2: '#8d7be0',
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
      p1: '#1f4fbf',
      p2: '#ffc93c',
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
      p1: '#f4b93a',
      p2: '#f5a8b8',
    },
    {
      bg: '#16161b',
      ink: '#f6efe0',
      t: '#f6efe0',
      t2: '#f6efe0',
      o1: '#f6efe0',
      o2: '#2a1f5c',
      o4: '#ff6b43',
      p1: '#ffcf3a',
      p2: '#7fd0c0',
    },
    {
      bg: '#f7b7c3',
      ink: '#3a0f1e',
      t: '#c4242f',
      t2: '#ffe9d6',
      o1: '#ffe9d6',
      o2: '#3a0f1e',
      o4: '#e2452b',
      p1: '#ffd45c',
      p2: '#2f7f6b',
    },
  ];

  /* the earlier layout: one big screened object above or below the headline */
  const early = function (d, R, p) {
    const L = lines(d),
      bg = p.bg,
      faces = R.type.shuffle(['anton', 'league', 'bigshoulders', 'sofia', 'bowlby', 'archivo']),
      sf = R.type.pick(['schibsted', 'barlow', 'bricolage']),
      M = 54,
      col = p.big(bg, R.colour.chance(0.6) ? p.a : p.ink),
      ink = p.small(bg);
    const low = R.layout.chance(0.4);
    SZ.note('layout', low ? 'Headline below' : 'Headline on top', low + 'false');
    let g = '';
    const foot = (y) => {
      const s = 25;
      let o = B(M, y, W - 2 * M, 6, ink);
      const cells = [L.when, L.where, L.fine].filter((q) => q.length),
        cw = (W - 2 * M) / Math.max(2, cells.length);
      let y2 = y;
      const cz = cellSize(cells, sf, (s + 3) * SZ.near, cw - 26);
      cells.forEach((q, i) => {
        const c = SZ.para(q, {
          font: sf,
          size: cz,
          x: M + i * cw,
          y: y + 28,
          width: cw - 26,
          lead: 1.28,
          fill: ink,
        });
        o += c.svg;
        y2 = Math.max(y2, c.y2);
      });
      return { svg: o, y2 };
    };
    const f0 = foot(0),
      fy = H - M - f0.y2;
    g += foot(fy).svg;
    const over = [d.kicker, ...L.support].filter(Boolean);
    const strip = (yy) => {
      const s = SZ.para([over.join('  /  ')], {
        font: sf,
        size: 27 * Math.sqrt(SZ.near),
        x: M,
        y: yy,
        width: W - 2 * M,
        lead: 1.25,
        fill: ink,
      });
      return s;
    };
    const avail = fy - M;
    const maxT = avail * (d.title.split(' ').length > 2 ? 0.5 : 0.42);
    /* first face, in seeded order, whose lines can fill the sheet */
    const tries = faces.map((f) => [
        f,
        SZ.stack(up(d.title), {
          font: f,
          x: M,
          y: 0,
          width: W - 2 * M,
          maxH: maxT,
          maxLines: 3,
          gap: 16,
          ratio: 2.4,
        }),
      ]),
      [tf, t0] = tries.find((q) => q[1].fill > 0.985) || tries.sort((a, b) => b[1].fill - a[1].fill)[0],
      th = t0.y2;
    R.type.used(tf);
    const st0 = over.length ? strip(0) : { y2: 0 };
    let boxY1, boxY2, ty;
    if (low) {
      ty = fy - 34 - th;
      boxY1 = M + (over.length ? st0.y2 + 24 : 0);
      boxY2 = ty + Math.min(60, t0.items[0].h * 0.3);
      if (over.length) g += strip(M).svg;
    } else {
      ty = M;
      boxY1 = ty + th - Math.min(70, t0.items[t0.items.length - 1].h * 0.34);
      boxY2 = fy - 30 - (over.length ? st0.y2 + 26 : 0);
      if (over.length) g += strip(boxY2 + 26).svg;
    }
    const block =
        C.L(bg) > 0.55
          ? C.on(bg, R.colour.shuffle([p.ink, p.a, p.c]), 2.2)
          : C.on(bg, R.colour.shuffle([p.a, p.b, p.ink]), 2.2),
      bh = boxY2 - boxY1,
      tex = R.art.i(0, 3),
      tone = C.mix(block, C.L(block) > 0.5 ? p.dark : p.light, 0.22);
    const full = R.layout.free && R.layout.chance(0.5),
      box = full
        ? [0, low && !over.length ? 0 : boxY1, W, low && !over.length ? boxY2 : bh]
        : [M, boxY1, W - 2 * M, bh];
    if (R.layout.free)
      SZ.note(
        'layout',
        full
          ? low
            ? 'Wide picture on top'
            : 'Wide picture below'
          : low
            ? 'Headline below'
            : 'Headline on top',
        '' + low + full,
      );
    let back = B(...box, block);
    const bc = [M + (W - 2 * M) * R.layout.r(0.4, 0.6), boxY1 + bh * 0.52];
    if (tex === 0) back += A.dots(box, 15, 0.6, (x, yy) => Math.max(0, 1 - yy * 1.3), tone);
    else if (tex === 1) {
      let q = '';
      for (let i = 0; i < 28; i += 2) {
        const a = (i / 28) * 6.283,
          b = ((i + 1) / 28) * 6.283;
        q += `M${n(bc[0])} ${n(bc[1])}L${n(bc[0] + 1300 * Math.cos(a))} ${n(bc[1] + 1300 * Math.sin(a))}L${n(bc[0] + 1300 * Math.cos(b))} ${n(bc[1] + 1300 * Math.sin(b))}Z`;
      }
      back += P(q, tone);
    } else if (tex === 2) back += O(bc[0], bc[1], bh * 0.42, tone);
    else back += A.lines(box, 22, 0, 9, tone);
    const [ob, sh] = [C.on(block, [p.light, p.b, p.a], 1.7), C.on(block, [p.dark], 1.05)],
      acc = C.on(
        block,
        [p.a, p.c, p.b, p.light].filter((c) => c !== block && C.contrast(c, sh) > 1.6).concat(ob),
        1.5,
      );
    const pal = {
      base: ob,
      shade: C.contrast(sh, block) < 1.15 && C.L(block) < 0.4 ? C.shift(block, -0.12) : sh,
      light: C.mix(ob, '#ffffff', 0.5),
      accent: acc,
    };
    const clear = low ? 0 : Math.min(40, t0.items[t0.items.length - 1].h * 0.2);
    const kind = A.discFor(d.topics, R.art);
    SZ.note('art', A.artName(kind), kind + tex);
    back += G(
      `translate(${n(bc[0])} ${n(bc[1] + clear)}) scale(${n(Math.min((bh - clear) / 430, 1.75) * 100) / 100}) rotate(${n(R.art.r(-9, 9))})`,
      (A.disc[kind] || SZ.forms[kind])(pal),
    );
    g += A.clip(`M${box[0]} ${n(box[1])}h${box[2]}v${n(box[3])}h${-box[2]}Z`, back);
    const t = SZ.stack(up(d.title), {
      font: tf,
      x: M,
      y: ty,
      width: W - 2 * M,
      maxH: maxT,
      maxLines: 3,
      gap: 16,
      ratio: 2.4,
      fill: col,
    });
    g += t.items.map((i) => S(i.d, bg, 14, 'stroke-linejoin="round"')).join('') + t.svg;
    return sheet(bg, g + A.wear(R.art, bg, 420));
  };

  const NAMES = {
    bleed: 'Headline over the picture',
    slice: 'Picture cut into bands',
    upright: 'Headline up the side',
  };
  const named = (k) => {
    SZ.note('layout', NAMES[k], k === 'slice' ? undefined : k);
    return k;
  };

  const kept = ['bpyc', 'r3xy', 'vkf7', 'cusd'];
  SZ.styles.headliner = {
    name: 'Headliner',
    palettes: [
      'tomato',
      'bone',
      'carbon',
      'mustard',
      'ultramarine',
      'brick',
      'lemon',
      'slate',
      'clay',
      'rosewood',
    ],
    make(d, R0, p, cast) {
      if (isEarly(cast, 'headliner', kept, 0.25)) return early(d, R0, p);
      const R = fresh(cast);
      R.pick.f();
      return layouts[named(R.pick.pick(['bleed', 'slice', 'upright']))](
        d,
        tint(SZ.tones.pick(bills, R.colour), R.colour),
        R,
        'schibsted',
      );
    },
  };
})();
