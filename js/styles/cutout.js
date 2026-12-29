/* Cutout: paper shapes with one screened drawing on top. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, S, O, B, G } = A;
  const { up, lines, sheet, drawing, setOf, fresh } = SZ.kit;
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
    return SZ.kit.details(d, {
      x: 44,
      w: W - 88,
      y: 0,
      bold: 'schibsted',
      font: 'schibstedm',
      fill: c.ink,
      rule: 4,
    });
  };
  const words = (d, c, font, y, maxH) => {
    const sup = SZ.para(d.support, {
        font: 'schibstedm',
        size: 36 * Math.sqrt(SZ.near),
        x: 44,
        y: 0,
        width: W - 88,
        lead: 1.25,
        fill: c.ink,
      }),
      sh = d.support.length ? sup.y2 + 18 : 0,
      kh = d.kicker ? 44 : 0,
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
        track: { schibsted: -0.025, bricolage: -0.008 }[font] || 0,
      }),
      th = t.y2 - t.y1;
    return {
      svg:
        (kh
          ? T(up(d.kicker), {
              font: 'schibsted',
              size: 27,
              track: 0.02,
              x: 44,
              y: y + 20,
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
      const kind = drawing(
          R,
          [
            'pluck',
            'turned',
            'gather',
            'swell',
            'stack',
            'sway',
            'fruit',
            'tide',
            'summit',
            'bunch',
            'wings',
          ],
          ['simmer', 'door'],
        ),
        [k, rot] = {
          simmer: [0.82, 8],
          door: [0.9, 4],
          pluck: [0.92, -16],
          turned: [0.93, -7],
          gather: [0.88, 12],
          swell: [0.82, 18],
          stack: [0.86, 4],
          sway: [0.8, -12],
          fruit: [0.8, -6],
          tide: [0.92, 0],
          summit: [0.86, 0],
          bunch: [0.86, 3],
          wings: [0.92, -14],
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
      /* the same number of picks on every size of sheet, so the drawing chosen after them is always the same one */
      const step = W / 100;
      for (let i = 0, v = 0; i < 105; i++) {
        const x = n(i * step - 20);
        v = v * 0.86 + (R.art.f() - 0.5) * 13;
        const y = tear - 26 + slope * (x / W - 0.5) + v;
        hi += `${hi ? 'L' : 'M'}${x} ${n(y - 12 - R.art.f() * 9)}`;
        lo += `${lo ? 'L' : 'M'}${x} ${n(y + R.art.f() * 5)}`;
      }
      const side = R.layout.chance(0.5),
        r = W * R.layout.r(0.18, 0.25),
        kind = drawing(
          R,
          [
            'door',
            'stack',
            'turned',
            'gather',
            'swell',
            'simmer',
            'fruit',
            'tide',
            'summit',
            'bunch',
            'wings',
          ],
          ['pluck', 'sway'],
        ),
        [k, dy] = {
          pluck: [0.98, 0.56],
          sway: [0.94, 0.56],
          door: [1.02, 0.56],
          stack: [0.98, 0.56],
          turned: [1.02, 0.56],
          gather: [1.02, 0.54],
          swell: [0.96, 0.56],
          simmer: [0.94, 0.56],
          fruit: [0.92, 0.57],
          tide: [1, 0.56],
          summit: [0.98, 0.56],
          bunch: [0.94, 0.55],
          wings: [1.02, 0.56],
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
    const kind = drawing(
        R,
        ['simmer', 'sway', 'swell', 'gather', 'turned', 'stack', 'fruit', 'tide', 'summit', 'bunch', 'wings'],
        ['pluck', 'door'],
      ),
      k = {
        pluck: 0.9,
        door: 0.88,
        simmer: 0.82,
        sway: 0.88,
        swell: 0.82,
        gather: 0.92,
        turned: 0.92,
        stack: 0.9,
        fruit: 0.8,
        tide: 0.92,
        summit: 0.72,
        bunch: 0.88,
        wings: 1,
      }[kind];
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
    /* the last two only turn up once the colours are shuffled */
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
        bg: '#143a2b',
        ink: '#f6ecd6',
        pal: ['#f6ecd6', '#ec7b3b', '#a5c4a0', '#f2c14e', '#f3a6b0'],
        sky: '#f3a6b0',
        sun: '#ec7b3b',
        pic: pic('#f2c14e', '#0b2219', '#a5c4a0'),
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
        bg: '#e4dbf5',
        ink: '#241645',
        pal: ['#fdf8ee', '#5b36c4', '#ee6a4d', '#ffd45c', '#b79be0'],
        sky: '#b79be0',
        sun: '#ffd45c',
        pic: pic('#ffd9a8', '#241645', '#ee6a4d'),
      },
    ];

  const NAMES = { inlay: 'Picture on tiles', torn: 'Torn paper', spot: 'Picture in an arch' };
  const named = (k) => {
    SZ.note('layout', NAMES[k], k);
    return k;
  };

  SZ.styles.cutout = {
    name: 'Cutout',
    palettes: ['tomato'],
    make(d, _, p, cast) {
      const R = fresh(cast);
      return layouts[named(R.layout.pick(['inlay', 'torn', 'spot']))](
        d,
        setOf(R, papers.slice(0, 6), papers.slice(6)),
        R,
        R.type.pick(['schibsted', 'schibsted', 'bricolage', 'sofia', 'league']),
      );
    },
  };
})();
