/* Cutout: paper shapes with one screened drawing on top. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, S, O, B, G } = A;
  const { up, lines, sheet, drawing, tint, fresh, isEarly } = SZ.kit;
  let W, H, Y;
  SZ.onSheet((s) => ({ W, H, Y } = s));

  const INK = '#15151a';
  const edge = (svg, r) => {
    const id = SZ.id();
    return `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="m"/><feFlood flood-color="#fffdf7"/><feComposite in2="m" operator="in" result="e"/><feMerge><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
  };
  const tile = {
    q0: (x, y, s, f) => P(`M${x} ${y}H${x + s}A${s} ${s} 0 0 1 ${x} ${y + s}Z`, f),
    q1: (x, y, s, f) => P(`M${x + s} ${y}V${y + s}A${s} ${s} 0 0 1 ${x} ${y}Z`, f),
    q2: (x, y, s, f) => P(`M${x + s} ${y + s}H${x}A${s} ${s} 0 0 1 ${x + s} ${y}Z`, f),
    q3: (x, y, s, f) => P(`M${x} ${y + s}V${y}A${s} ${s} 0 0 1 ${x + s} ${y + s}Z`, f),
    up: (x, y, s, f) => P(`M${x} ${y + s}A${s / 2} ${s / 2} 0 0 1 ${x + s} ${y + s}Z`, f),
    dn: (x, y, s, f) => P(`M${x} ${y}A${s / 2} ${s / 2} 0 0 0 ${x + s} ${y}Z`, f),
    leaf: (x, y, s, f) =>
      P(
        `M${x} ${y}H${x + s / 2}A${s / 2} ${s / 2} 0 0 1 ${x + s} ${y + s / 2}V${y + s}H${x + s / 2}A${s / 2} ${s / 2} 0 0 1 ${x} ${y + s / 2}Z`,
        f,
      ),
    bars: (x, y, s, f) => [0, 1, 2, 3].map((i) => B(x, y + (i * s) / 4, s, s / 8, f)).join(''),
    dots: (x, y, s, f) => A.dots([x, y, s, s], s / 9, 0.785, (u, v) => 0.12 + 0.62 * v, f),
  };
  const captions = (d, c) => {
    const cells = [
        ['When', d.when],
        ['Where', d.where],
        ['Good to know', d.fine],
      ].filter((q) => q[1].length),
      cw = (W - 68) / Math.max(1, cells.length),
      draw = (z) => {
        let g = '',
          y2 = 0;
        cells.forEach(([h, q], i) => {
          const x = 44 + i * cw,
            s = SZ.para(q, {
              font: 'schibsted',
              size: z,
              x,
              y: 38 * SZ.near,
              width: cw - 22,
              lead: 1.24,
              fill: c.ink,
            });
          g +=
            S(`M${n(x)} 0H${n(x + cw - 20)}`, c.ink, 2.5) +
            T(up(h), {
              font: 'dmmono',
              size: 15 * SZ.near,
              track: 0.06,
              x,
              y: 24 * SZ.near,
              fill: c.ink,
              maxW: cw - 20,
            }).svg +
            s.svg;
          y2 = Math.max(y2, s.y2);
        });
        return { svg: g, y2 };
      };
    let z = 24 * SZ.near,
      s = draw(z);
    while (s.y2 > H * 0.2 * SZ.near && z > 15 * SZ.near) s = draw(--z);
    return s;
  };
  const words = (d, c, font, y, maxH) => {
    const sup = SZ.para(d.support, {
        font: 'schibstedm',
        size: 28 * Math.sqrt(SZ.near),
        x: 44,
        y: 0,
        width: W - 88,
        lead: 1.25,
        fill: c.ink,
      }),
      sh = d.support.length ? sup.y2 + 18 : 0,
      kh = d.kicker ? 36 : 0,
      t = SZ.rag(d.title, {
        font,
        x: 44,
        y: 0,
        width: W - 88,
        maxH: Math.max(100, maxH - kh - sh),
        maxLines: 3,
        maxSize: 220,
        lead: font === 'league' || font === 'sofia' ? 0.92 : 0.9,
        anchor: 'l',
        fill: c.ink,
        track: font === 'schibsted' || font === 'bricolage' ? -0.025 : 0,
      }),
      th = t.y2 - t.y1;
    return {
      svg:
        (kh
          ? T(up(d.kicker), {
              font: 'dmmono',
              size: 20,
              track: 0.04,
              x: 44,
              y: y + 14,
              fill: c.ink,
              maxW: W - 88,
            }).svg
          : '') +
        G(`translate(0 ${n(y + kh - t.y1)})`, t.svg) +
        (sh ? G(`translate(0 ${n(y + kh + th + 18)})`, sup.svg) : ''),
      h: kh + th + sh,
    };
  };
  const layouts = {
    /* a floor of paper tiles with one big drawing laid across it */
    inlay(d, c, R, font) {
      const f = captions(d, c),
        fy = H - 40 - f.y2,
        s = W / 4,
        rows = Math.max(2, Math.min(4, Math.round((H * 0.56) / s), Math.floor((fy - 190) / s))),
        ah = rows * s,
        kinds = R.art.shuffle(['q0', 'q1', 'q2', 'q3', 'up', 'dn', 'leaf', 'bars', 'dots', 'q0', 'q2']),
        used = [];
      let g = '',
        q = 0;
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < 4; i++) {
          const away = [used[j * 4 + i - 1], used[(j - 1) * 4 + i]].filter(
              (v, z) => v !== undefined && (z || i),
            ),
            free = [0, 1, 2, 3, 4].filter((v) => !away.includes(v)),
            a = R.colour.pick(free);
          used.push(a);
          const over = R.colour.pick(
              [0, 1, 2, 3, 4].filter((v) => v !== a && C.contrast(c.pal[v], c.pal[a]) > 1.15),
            ),
            inner = i > 0 && i < 3 && j > 0 && j < rows - 1;
          g += B(i * s, j * s, s + 0.6, s + 0.6, c.pal[a]);
          if (!inner)
            g += A.clip(
              `M${i * s} ${j * s}h${s}v${s}h${-s}Z`,
              tile[kinds[q++ % kinds.length]](i * s, j * s, s, c.pal[over === undefined ? 0 : over]),
            );
        }
      const kind = drawing(R, ['pluck', 'turned', 'gather', 'swell', 'stack', 'sway']),
        [k, rot] = {
          pluck: [0.92, -16],
          turned: [0.93, -7],
          gather: [0.88, 12],
          swell: [0.82, 18],
          stack: [0.86, 4],
          sway: [0.8, -12],
        }[kind];
      g += edge(
        SZ.forms.draw(
          kind,
          c.pic,
          W / 2,
          ah * 0.505,
          (Math.min(ah, W * 0.8) / 400) * k,
          rot * R.art.r(0.8, 1.2),
        ),
        11,
      );
      return sheet(
        c.bg,
        g + words(d, c, font, ah + 36, fy - 26 - ah - 36).svg + G(`translate(0 ${n(fy)})`, f.svg),
      );
    },
    /* two papers ripped across the foot of a close-up */
    torn(d, c, R, font) {
      const f = captions(d, c),
        fy = H - 40 - f.y2,
        w = words(d, c, font, 0, Math.min(H * 0.3, 360) + (d.support.length > 2 ? 60 : 0)),
        tear = fy - w.h - 62,
        slope = R.layout.r(34, 62) * (R.layout.chance(0.5) ? 1 : -1);
      let hi = '',
        lo = '';
      for (let x = -20, v = 0; x <= W + 20; x += 9) {
        v = v * 0.86 + (R.art.f() - 0.5) * 13;
        const y = tear - 26 + slope * (x / W - 0.5) + v;
        hi += `${hi ? 'L' : 'M'}${x} ${n(y - 12 - R.art.f() * 9)}`;
        lo += `${lo ? 'L' : 'M'}${x} ${n(y + R.art.f() * 5)}`;
      }
      const side = R.layout.chance(0.5),
        r = W * R.layout.r(0.18, 0.25),
        kind = drawing(R, ['door', 'stack', 'turned', 'gather', 'swell', 'simmer']),
        [k, dy] = {
          door: [1.02, 0.56],
          stack: [0.98, 0.56],
          turned: [1.02, 0.56],
          gather: [1.02, 0.54],
          swell: [0.96, 0.56],
          simmer: [0.94, 0.56],
        }[kind],
        sc = Math.min((tear / 400) * k, (W / 400) * 0.86);
      let g =
        B(0, 0, W, tear + 80, c.sky) +
        A.dots([0, 0, W, tear + 60], 17, 0.785, (u, v) => 0.08 + 0.55 * v, C.shift(c.sky, -0.07)) +
        O(side ? W - r * 0.35 : r * 0.35, r * 0.55, r, c.sun) +
        edge(
          SZ.forms.draw(kind, c.pic, W * (side ? 0.5 : 0.53), tear * dy, sc, R.art.r(3, 8) * (side ? -1 : 1)),
          12,
        );
      return sheet(
        c.bg,
        g +
          P(hi + `V${H}H-20Z`, '#fffdf7') +
          P(lo + `V${H}H-20Z`, c.bg) +
          G(`translate(0 ${n(tear + 34)})`, w.svg) +
          G(`translate(0 ${n(fy)})`, f.svg),
      );
    },
  };
  /* the headline first, then one flat arch with an oversized drawing breaking out of it */
  layouts.spot = (d, c, R, font) => {
    const f = captions(d, c),
      fy = H - 40 - f.y2,
      foot = fy - 30,
      w = words(d, c, font, 48, Math.min(H * 0.34, 420)),
      a0 = 48 + w.h + 26,
      ah = foot - a0,
      r = Math.min(W * 0.44, ah * 0.5),
      rw = r * 0.86,
      cx = W * R.layout.r(0.48, 0.54),
      cy = a0 + rw + (ah - 2 * r) * 0.5,
      arch = `M${n(cx - rw)} ${n(foot)}V${n(cy)}A${n(rw)} ${n(rw)} 0 0 1 ${n(cx + rw)} ${n(cy)}V${n(foot)}Z`,
      away = c.pal.filter((v) => C.contrast(v, c.bg) > 1.25),
      shape = [c.sky, c.sun, ...away].find((v) => C.contrast(v, c.bg) > 1.25),
      rest = away.filter((v) => v !== shape);
    let g =
      w.svg +
      P(arch, shape) +
      A.clip(
        arch,
        A.dots(
          [cx - rw, cy - rw, 2 * rw, foot - cy + rw],
          15,
          0.785,
          (u, v) => Math.max(0, v - 0.35) * 0.9,
          C.shift(shape, C.L(shape) > 0.5 ? -0.09 : 0.09),
        ),
      );
    const kinds = R.art.shuffle(['q0', 'q1', 'q2', 'q3', 'up', 'dn', 'leaf']),
      side = R.layout.chance(0.5),
      s1 = W * 0.14,
      s2 = W * 0.125;
    g +=
      tile[kinds[0]](side ? 44 : W - 44 - s1, foot - s1 - ah * 0.08, s1, rest[0] || c.ink) +
      tile[kinds[1]](side ? W - 44 - s2 : 44, a0 + ah * 0.12, s2, rest[1] || rest[0] || c.ink);
    const kind = drawing(R, ['simmer', 'sway', 'swell', 'gather', 'turned', 'stack']),
      k = { simmer: 0.82, sway: 0.88, swell: 0.82, gather: 0.92, turned: 0.92, stack: 0.9 }[kind];
    g += edge(
      SZ.forms.draw(
        kind,
        c.pic,
        cx,
        a0 + ah * 0.53,
        (Math.min(ah / 2, W * 0.42) / 200) * k,
        R.art.r(6, 15) * (side ? 1 : -1),
      ),
      12,
    );
    return sheet(c.bg, g + G(`translate(0 ${n(fy)})`, f.svg));
  };
  /* pal: the tiles, sky and sun: the torn sheet, pic: the drawing (base, shade, light, accent) */
  const pic = (base, shade, accent) => ({ base, shade, light: '#ffffff', accent }),
    papers = [
      {
        bg: '#f3ecdf',
        ink: INK,
        pal: ['#f3ecdf', '#e4452c', '#f3b62f', '#2350c7', '#f5a9b8'],
        sky: '#f5a9b8',
        sun: '#e4452c',
        pic: pic('#f3ecdf', INK, '#f3b62f'),
      },
      {
        bg: '#dfe8f4',
        ink: '#1c2350',
        pal: ['#f7b8c4', '#1c2350', '#f27a54', '#f5c542', '#8fb8e8'],
        sky: '#8fb8e8',
        sun: '#f5c542',
        pic: pic('#f7b8c4', '#1c2350', '#f27a54'),
      },
      {
        bg: '#f3ecdf',
        ink: '#17382c',
        pal: ['#fff6e2', '#17382c', '#f27a54', '#ffd45c', '#f7a9b6'],
        sky: '#f27a54',
        sun: '#ffd45c',
        pic: pic('#ffd45c', '#17382c', '#f7a9b6'),
      },
      {
        bg: INK,
        ink: '#f6efe0',
        pal: ['#f6efe0', '#7fd0c0', '#f4b82e', '#e4452c', '#3a4fc4'],
        sky: '#7fd0c0',
        sun: '#e4452c',
        pic: pic('#7fd0c0', INK, '#f4b82e'),
      },
      {
        bg: '#2350c7',
        ink: '#fff6e2',
        pal: ['#fff6e2', '#f5a9b8', '#f4b82e', '#e4452c', '#12286e'],
        sky: '#f4b82e',
        sun: '#e4452c',
        pic: pic('#f5a9b8', '#0f1530', '#f4b82e'),
      },
      {
        bg: '#f6d9cf',
        ink: '#4a1022',
        pal: ['#fff4ea', '#c92f45', '#f4b75c', '#3c6e5c', '#4a1022'],
        sky: '#f4b75c',
        sun: '#c92f45',
        pic: pic('#fff4ea', '#4a1022', '#5fa58c'),
      },
      {
        bg: '#143a2b',
        ink: '#f6ecd6',
        pal: ['#f6ecd6', '#ec7b3b', '#a5c4a0', '#f2c14e', '#f3a6b0'],
        sky: '#f3a6b0',
        sun: '#ec7b3b',
        pic: pic('#f2c14e', '#0b2219', '#a5c4a0'),
      },
      {
        bg: '#e4dbf5',
        ink: '#241645',
        pal: ['#fdf8ee', '#5b36c4', '#ee6a4d', '#ffd45c', '#b79be0'],
        sky: '#b79be0',
        sun: '#ffd45c',
        pic: pic('#ffd9a8', '#241645', '#ee6a4d'),
      },
    ];

  /* the earlier layout: a collage of offset blocks behind one object */
  const early = function (d, R, p) {
    const L = lines(d),
      bg = p.bg,
      tf = R.type.pick(['league', 'sofia', 'schibsted', 'bricolage', 'anton']),
      mf = R.type.pick(['dmmono', 'martian']),
      M = 56,
      ms = (mf === 'martian' ? 17 : 21) * SZ.near;
    const text = p.small(bg),
      head = p.big(bg, p.ink);
    const artTop = R.layout.chance(0.65);
    SZ.note('layout', artTop ? 'Headline below' : 'Headline on top');
    const cols = R.colour
      .shuffle([p.a, p.b, p.c])
      .sort((x, y) => (C.contrast(bg, y) > 1.5) - (C.contrast(bg, x) > 1.5));
    const t0 = SZ.rag(d.title, {
        font: tf,
        x: M,
        y: 0,
        width: W - 2 * M,
        maxH: 300 * Y,
        maxLines: 3,
        maxSize: 190 * Math.max(1, Y),
        lead: tf === 'league' || tf === 'sofia' || tf === 'anton' ? 0.94 : 1,
      }),
      th = t0.y2 - t0.y1;
    const chip = C.on(bg, cols, 2.6);
    let g = '';
    const chips = (parts, y) => {
      let x = M,
        o = '';
      for (const q of parts) {
        const s = up(q),
          w = (SZ.outline(mf, s, 0.02).w * ms) / 100 + 26;
        if (x > M && x + w > W - M) {
          x = M;
          y += ms + 32;
        }
        const ww = Math.min(w, W - 2 * M);
        o +=
          `<rect x="${x}" y="${n(y)}" width="${n(ww)}" height="${ms + 22}" fill="${chip}"/>` +
          T(s, {
            font: mf,
            size: ms,
            track: 0.02,
            x: x + 13,
            y: y + 11 + ms * 0.5 + SZ.capH(mf, ms) / 2,
            fill: C.on(chip, [p.dark, p.light, '#ffffff'], 4.5),
            maxW: ww - 26,
          }).svg;
        x += ww + 12;
      }
      return { svg: o, y2: y + ms + 22 };
    };
    const tags = [...L.when, ...L.where],
      c0 = tags.length ? chips(tags, 0).y2 : 0;
    const body = [...L.support, ...L.fine];
    const pr = (y) =>
      SZ.para(body, {
        font: 'schibstedm',
        size: 29 * Math.sqrt(SZ.near),
        x: M,
        y,
        width: W - 2 * M - 60,
        lead: 1.32,
        fill: text,
      });
    const b0 = body.length ? pr(0).y2 : 0;
    const kh = d.kicker ? ms + 26 : 0,
      blockH = kh + th + (b0 ? 28 + b0 : 0) + (c0 ? 32 + c0 : 0),
      a1 = artTop ? 0 : M + blockH + 40,
      a2 = artTop ? H - M - blockH - 44 : H,
      ah = a2 - a1;
    let y = artTop ? H - M - blockH : M;
    /* the blocks step across each other; the object breaks out of them */
    const x0 = R.layout.r(0.1, 0.18) * W,
      w1 = R.layout.r(0.36, 0.44) * W,
      w2 = W - x0 - w1 - R.layout.r(0.06, 0.12) * W,
      o1 = artTop ? 0.1 : 0.08;
    const r1 = [x0, a1 + ah * o1, w1, ah * (0.88 - o1)],
      r2 = [x0 + w1, a1 + ah * (o1 + 0.12), w2, ah * (0.98 - o1 - 0.12)];
    R.layout.f(); /* an unused pick, kept so that the picks after it stay the same */
    const tone = (c) => C.mix(c, C.L(c) > 0.5 ? p.dark : p.light, 0.3);
    let art =
      B(...r1, cols[0]) +
      A.clip(
        `M${n(r1[0])} ${n(r1[1])}h${n(r1[2])}v${n(r1[3])}h${n(-r1[2])}Z`,
        A.dots(r1, 10, 0.4, (x, yy) => yy * 0.75, tone(cols[0])),
      );
    art +=
      B(...r2, cols[1]) +
      A.clip(
        `M${n(r2[0])} ${n(r2[1])}h${n(r2[2])}v${n(r2[3])}h${n(-r2[2])}Z`,
        R.art.chance(0.5)
          ? A.lines(r2, 13, R.art.pick([0, 0.785, 1.571]), 3, tone(cols[1]))
          : A.dots(r2, 12, 0.785, (x, yy) => 0.16 + 0.5 * (1 - yy) * x, tone(cols[1])),
      );
    const kind = A.objectFor(d.topics, R.art);
    SZ.note('art', A.artName(kind));
    const dk = C.mix(p.dark, '#0c0c0c', 0.45),
      pal = {
        base: '#f6f3ea',
        shade: dk,
        light: '#ffffff',
        accent: R.art.chance(0.6) ? '#cfcbc0' : p.light === bg ? '#e6e2d6' : p.light,
      };
    const sc = Math.min(ah / 455, 1.7),
      ox = x0 + (w1 + w2) * R.layout.r(0.46, 0.56),
      oy = a1 + ah * (artTop ? 0.54 : 0.5),
      id = SZ.id();
    /* white paper edge around the object, as if cut with scissors */
    art +=
      `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="8" result="m"/><feFlood flood-color="#fffdf7"/><feComposite in2="m" operator="in" result="e"/><feMerge><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
      `<g filter="url(#${id})">${A.setObject(kind, pal, ox, oy, sc, R.art.r(-9, 9))}</g>`;
    g += art;
    if (d.kicker) {
      g += T(up(d.kicker), {
        font: mf,
        size: ms,
        track: 0.02,
        x: M,
        y: y + ms,
        fill: text,
        maxW: W - 2 * M,
      }).svg;
      y += kh;
    }
    const t = SZ.rag(d.title, {
      font: tf,
      x: M,
      y: 0,
      width: W - 2 * M,
      maxH: 300 * Y,
      maxLines: 3,
      maxSize: 190 * Math.max(1, Y),
      lead: tf === 'league' || tf === 'sofia' || tf === 'anton' ? 0.94 : 1,
      fill: head,
    });
    g += G(`translate(0 ${n(y - t.y1)})`, t.svg);
    y += th;
    if (b0) {
      g += pr(y + 28).svg;
      y += 28 + b0;
    }
    if (c0) g += chips(tags, y + 32).svg;
    return sheet(bg, g);
  };

  const NAMES = { inlay: 'Picture on tiles', torn: 'Torn paper', spot: 'Picture in an arch' };
  const named = (k) => {
    SZ.note('layout', NAMES[k], k === 'slice' ? undefined : k);
    return k;
  };

  const kept = ['8hcf', 'eqmp', 'pe84', 'k23s'];
  SZ.styles.cutout = {
    name: 'Cutout',
    palettes: ['slate', 'ultramarine', 'tomato', 'sky', 'mustard', 'plum', 'lagoon', 'lilac', 'bone', 'clay'],
    make(d, R0, p, cast) {
      if (isEarly(cast, 'cutout', kept, 0.25)) return early(d, R0, p);
      const R = fresh(cast);
      R.pick.f();
      return layouts[named(R.pick.pick(['inlay', 'torn', 'spot']))](
        d,
        tint(SZ.tones.pick(papers, R.colour), R.colour),
        R,
        R.type.pick(['schibsted', 'schibsted', 'bricolage', 'sofia', 'league']),
      );
    },
  };
})();
