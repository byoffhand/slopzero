/* Overprint: large plain shapes in transparent inks, with a strict grid of type. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    n = SZ.n,
    { P, O, B, G } = A;
  const { lines, sheet, cellSize } = SZ.kit;
  let W, H, Y;
  SZ.onSheet((s) => ({ W, H, Y } = s));

  /* swelling dots over a whole dark sheet, in rings; behind the words they sink back almost into the ground */
  function dotted(d, R, p) {
    const L = lines(d),
      bg = C.shift(p.dark, 0.02),
      ink = C.on(bg, ['#fffaf0'], 7),
      M = 58,
      high = R.layout.chance(0.35),
      away = R.layout.free && R.layout.chance(0.5);
    SZ.note(
      'layout',
      away
        ? high
          ? 'All the words on top'
          : 'Facts on top, headline below'
        : high
          ? 'Headline on top'
          : 'Headline below',
    );
    const tf = R.type.pick(['schibsted', 'bricolage', 'archivo', 'sofia', 'league', 'sofia', 'bodoni']),
      sf = 'schibstedm',
      tight = tf === 'league' || tf === 'sofia';
    const bright = R.colour.shuffle(
        [p.a, p.c, p.b, p.bg, p.light].filter((c, i, a) => C.contrast(c, bg) > 2 && a.indexOf(c) === i),
      ),
      inks = bright.sort((a, b) => (C.chroma(b) > 0.06) - (C.chroma(a) > 0.06)).slice(0, 3);
    while (inks.length < 3) inks.push(C.shift(inks[0], 0.1, 0, 60 * inks.length));
    const cells = [L.when, L.where, L.fine].filter((q) => q.length),
      over = [d.kicker, ...L.support].filter(Boolean),
      gx = (W - 2 * M) / Math.max(2, cells.length),
      cz = cellSize(cells, sf, 29, gx - 24),
      box = [];
    const info = (y) => {
      let o = '',
        y2 = y;
      box.length = 0;
      cells.forEach((q, i) => {
        const x = M + i * gx,
          t = SZ.para(q, { font: sf, size: cz, x, y: y + 24, width: gx - 24, lead: 1.32, fill: ink });
        o += B(x, y, gx - 18, 4, ink) + t.svg;
        y2 = Math.max(y2, t.y2);
        box.push([x, y, x + gx - 18, t.y2]);
      });
      return { svg: o, y2 };
    };
    const t = SZ.rag(d.title, {
        font: tf,
        x: M,
        y: 0,
        width: W - 2 * M,
        maxH: 380 * Y,
        maxLines: 4,
        maxSize: (tight ? 250 : 178) * Math.max(1, Y),
        lead: tight ? 0.88 : 0.96,
        track: tight ? 0 : -0.025,
        fill: ink,
      }),
      th = t.y2 - t.y1,
      i0 = info(0).y2,
      more = (y) => SZ.para(over, { font: sf, size: 32, x: M, y, width: W - 2 * M, lead: 1.3, fill: ink }),
      s0 = over.length ? more(0).y2 + 32 : 0;
    const ty = high ? M : H - M - (away ? 0 : i0 + (i0 ? 46 : 0)) - th - s0,
      infoY = away ? (high ? M + th + s0 + 46 : M) : H - M - i0,
      f = info(infoY);
    let words = G(`translate(0 ${n(ty - t.y1)})`, t.svg) + f.svg;
    t.items.forEach((q) => box.push([q.x1, q.y1 + ty - t.y1, q.x2, q.y2 + ty - t.y1]));
    if (over.length) {
      const q = more(ty + th + 32);
      words += q.svg;
      q.items.forEach((v) => box.push([v.x1, v.y1, v.x2, v.y2]));
    }
    /* the rings open out from the middle of the free space */
    const z1 = high ? (away ? infoY + i0 : ty + th + s0) : away ? M + i0 : 0,
      z2 = high ? (away ? H : H - M - i0) : ty,
      N = Math.round(W / 41),
      sx = W / N,
      m = Math.round(H / sx),
      sy = H / m,
      r0 = Math.min(sx, sy) / 2,
      cx = W * R.art.pick([0.5, 0.5, 0.32, 0.68]),
      cy = (z1 + z2) / 2,
      len = Math.max(210, Math.min(340, (z2 - z1) * 0.5));
    let g = '';
    const hush = (x, y) => {
      let q = 1e9;
      for (const [a, b, c, e] of box)
        q = Math.min(q, Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - e)));
      const v = Math.max(0, Math.min(1, 1 - (q - 26) / 110));
      return v * v * (3 - 2 * v);
    };
    for (let j = 0; j < m; j++)
      for (let i = 0; i < N; i++) {
        const x = (i + 0.5) * sx,
          y = (j + 0.5) * sy,
          q = Math.hypot(x - cx, y - cy) / len;
        g += O(
          x,
          y,
          r0 * (0.2 + 0.72 * (0.5 + 0.5 * Math.cos(q * 2 * Math.PI))),
          C.mix(bg, inks[[1, 0, 2][Math.floor(q + 0.5) % 3]], 1 - 0.84 * hush(x, y)),
        );
      }
    return sheet(bg, g + words);
  }

  SZ.styles.overprint = {
    name: 'Overprint',
    ground: [],
    palettes: ['linen', 'cyanotype', 'bone', 'rosewood', 'mint', 'lemon', 'sky', 'lilac', 'brick'],
    make(d, R, p, cast) {
      /* codes chosen by hand keep their drawing. Among the rest, half of the plain circles and arches stay, and new drawings take the place of everything else */
      const mode = R.art.i(0, 3),
        q0 = cast.stream('art', 'new-pick'),
        stay =
          ['x739', 'gdjm', 'rewr', 'tbd3', 'j264', '42dd'].includes(cast.seed('art')) ||
          (mode % 3 === 0 && q0.chance(0.5)),
        kind = stay ? '' : q0.pick(['giant', 'rings', 'petals', 'nested', 'grids']),
        night = !stay && q0.chance(0.22),
        bleed = kind === 'giant' || kind === 'rings';
      SZ.note(
        'art',
        night
          ? 'Glowing dots'
          : kind
            ? {
                giant: 'Giant circles',
                rings: 'Crossing rings',
                petals: 'Petals',
                nested: 'Nested dots',
                grids: 'Dot grids',
              }[kind]
            : ['Circles', 'Tiles', 'Bars', 'Rainbows'][mode],
      );
      if (night) return dotted(d, R, p);
      const L = lines(d),
        bg = C.L(p.bg) > 0.86 ? p.bg : C.mix(p.bg, '#fffdf6', 0.72),
        ink = C.on(bg, [p.dark], 7),
        tf = R.type.pick([
          'schibsted',
          'schibsted',
          'bricolage',
          'bricolage',
          'archivo',
          'archivo',
          'sofia',
          'sofia',
          'league',
          'bodoni',
        ]),
        sf = 'schibstedm',
        M = 58,
        tight = tf === 'league' || tf === 'sofia',
        inks = R.colour.shuffle([p.a, p.c, p.b, p.bg].filter((c) => C.contrast(c, bg) > 1.35 && c !== ink));
      while (inks.length < 3)
        inks.push(
          C.shift(
            inks[0] || p.a,
            0.12 * (SZ.tones.now ? inks.length : 1),
            0,
            SZ.tones.now ? 0 : 70 * inks.length,
          ),
        );
      const gx = (W - 2 * M) / Math.max(2, [L.when, L.where, L.fine].filter((q) => q.length).length),
        over = [d.kicker, ...L.support].filter(Boolean),
        info = (y) => {
          const cells = [L.when, L.where, L.fine].filter((q) => q.length);
          let o = '',
            y2 = y;
          const cz = cellSize(cells, sf, 28 * SZ.near, gx - 24);
          cells.forEach((q, i) => {
            const x = M + i * gx;
            const s = SZ.para(q, { font: sf, size: cz, x, y: y + 24, width: gx - 24, lead: 1.32, fill: ink });
            o += B(x, y, gx - 18, 4, ink) + s.svg;
            y2 = Math.max(y2, s.y2);
          });
          return { svg: o, y2 };
        };
      const mk = (y, fill) =>
        SZ.rag(d.title, {
          font: tf,
          x: M,
          y,
          width: W - 2 * M,
          maxH: 330 * Y,
          maxLines: 4,
          maxSize: (tight ? 230 : 160) * Math.max(1, Y),
          lead: tight ? 0.88 : 0.96,
          track: tight ? 0 : -0.025,
          fill,
        });
      const t0 = mk(0),
        th = t0.y2 - t0.y1,
        i0 = info(0).y2,
        s0 = over.length
          ? SZ.para(over, {
              font: sf,
              size: 31 * Math.sqrt(SZ.near),
              x: M,
              y: 0,
              width: W - 2 * M,
              lead: 1.3,
            }).y2
          : 0,
        up2 = R.layout.chance(0.5),
        away = R.layout.free && R.layout.chance(0.5),
        flip = bleed && away,
        high = flip || (up2 && !bleed),
        top = high && away,
        split = !high && away;
      SZ.note(
        'layout',
        top
          ? 'All the words on top'
          : high
            ? 'Headline on top'
            : split
              ? 'Facts on top, headline below'
              : 'Headline below',
        [high, away],
      );
      let g = '';
      const ty = high ? M : H - M - (split ? 0 : i0 + 46) - th - (s0 ? s0 + 32 : 0),
        wordsEnd = ty + th + (s0 ? s0 + 32 : 0),
        infoY = top ? wordsEnd + 44 : split ? M : H - M - i0,
        a1 = flip
          ? 0
          : top
            ? infoY + i0 + 44
            : high
              ? M + th + 40 + (s0 ? s0 + 32 : 0)
              : split
                ? M + i0 + 44
                : M,
        a2 = flip ? H - (infoY + i0 + 44) : top ? H - M : high ? H - M - i0 - 44 : ty - 44,
        ah = a2 - a1,
        aw = W - 2 * M;
      let art = '';
      const mul = 'style="mix-blend-mode:multiply"';
      /* near-white ink vanishes when multiplied, so it is laid on again as a veil that lightens what it crosses */
      const pale = (f) => C.L(f) > 0.94;
      let veil = '';
      if (kind) {
        const turn = R.art.i(0, 3),
          dot = (x, y, r, f, m) => {
            art += O(x, y, r, f, m);
          };
        const byL = inks.slice(0, 3).sort((a, b) => C.contrast(b, bg) - C.contrast(a, bg));
        if (kind === 'grids') {
          const N = 9,
            u = aw / N,
            rr = Math.max(3, Math.round(ah / u)),
            ix = u * 0.24,
            sx = (aw - ix) / N,
            sy = (ah - ix) / rr,
            R0 = Math.min(sx, sy),
            X0 = M + ix / 2,
            Y0 = a1 + ix / 2;
          const f1 = (x, y) => (turn % 2 ? y : (x + y) / 2);
          for (let j = 0; j < rr; j++)
            for (let i = 0; i < N; i++)
              dot(
                X0 + (i + 0.5) * sx,
                Y0 + (j + 0.5) * sy,
                R0 * (0.13 + 0.37 * f1(i / (N - 1), j / (rr - 1))),
                byL[0],
                mul,
              );
          for (let j = 1; j < rr; j++)
            for (let i = 1; i < N; i++)
              dot(
                X0 + i * sx,
                Y0 + j * sy,
                R0 * (0.13 + 0.37 * (1 - f1((i - 0.5) / (N - 1), (j - 0.5) / (rr - 1)))),
                byL[1],
                mul,
              );
        } else if (kind === 'nested') {
          const N = 9,
            rr = Math.max(3, Math.round(ah / (aw / N))),
            sx = aw / N,
            sy = ah / rr,
            R0 = Math.min(sx, sy),
            f = (x, y) =>
              turn % 2 ? Math.min(1, Math.hypot(x - 0.5, ((y - 0.5) * ah) / aw) * 1.75) : (x + y) / 2;
          for (let j = 0; j < rr; j++)
            for (let i = 0; i < N; i++) {
              const v = f(i / (N - 1), j / (rr - 1)),
                x = M + (i + 0.5) * sx,
                y = a1 + (j + 0.5) * sy;
              dot(x, y, R0 * (0.12 + 0.36 * v), byL[0], mul);
              dot(x, y, R0 * (0.12 + 0.36 * (1 - v)), byL[1], mul);
            }
        } else if (kind === 'giant') {
          const w = W,
            h = a2,
            cir = (x, y, r, i) => {
              const f = inks[i % 3];
              dot(x, y, r, f, mul);
              if (pale(f)) veil += O(x, y, r, f, 'opacity="0.45"');
            };
          const r = w * 0.36,
            s = r * 1.44;
          if (turn % 2) {
            [
              [-1, 0],
              [0, 0],
              [1, 0],
            ].forEach(([x], i) => {
              cir(w / 2 + x * s, h - r, r, i);
            });
            [[-0.5], [0.5]].forEach(([x], i) => cir(w / 2 + x * s, h - r - s * 0.866, r, i + 2));
          } else {
            cir(w * 0.5, h - r * 1.0, r * 1.0, 0);
            cir(w * 0.5 - s * 0.5, h - r - s * 0.5, r, 1);
            cir(w * 0.5 + s * 0.5, h - r - s * 0.5, r, 2);
          }
        } else if (kind === 'rings') {
          const w = W,
            h = a2,
            N = 11,
            p0 = Math.hypot(w, h) / (N + 1.5),
            arc = (cx, cy, f) => {
              let q = '';
              for (let i = 0; i < N; i++) {
                const r2 = (i + 1) * p0,
                  r1 = r2 - p0 / 2;
                q += `M${n(cx - r2)} ${n(cy)}A${n(r2)} ${n(r2)} 0 1 1 ${n(cx + r2)} ${n(cy)}A${n(r2)} ${n(r2)} 0 1 1 ${n(cx - r2)} ${n(cy)}ZM${n(cx - r1)} ${n(cy)}A${n(r1)} ${n(r1)} 0 1 0 ${n(cx + r1)} ${n(cy)}A${n(r1)} ${n(r1)} 0 1 0 ${n(cx - r1)} ${n(cy)}Z`;
              }
              art += P(q, f, mul);
            };
          const c2 =
            turn % 2
              ? [
                  [0, h],
                  [w, h],
                ]
              : [
                  [0, 0],
                  [w, h],
                ];
          arc(...c2[0], byL[0]);
          arc(...c2[1], byL[1]);
        } else {
          /* petals: one quarter-round, turned by rule, then printed again over circles in a second ink */
          const c = 4,
            s = aw / c,
            rr = Math.max(2, Math.round(ah / s)),
            sy = ah / rr,
            leaf = (x, y, w, h, flip, f) => {
              const over = (d) => {
                art += P(d, f, mul);
                if (dark(f)) veil += P(d, f, 'opacity="0.7"');
              };
              over(
                flip
                  ? `M${n(x)} ${n(y)}A${n(w)} ${n(h)} 0 0 1 ${n(x + w)} ${n(y + h)}A${n(w)} ${n(h)} 0 0 1 ${n(x)} ${n(y)}Z`
                  : `M${n(x + w)} ${n(y)}A${n(w)} ${n(h)} 0 0 1 ${n(x)} ${n(y + h)}A${n(w)} ${n(h)} 0 0 1 ${n(x + w)} ${n(y)}Z`,
              );
            },
            /* two strong inks print nearly black where they cross, so the petal is laid on again to bring its own colour back */
            dark = (f) => C.L(C.hex(C.rgb(f).map((c, i) => c * C.rgb(byL[2])[i]))) < 0.55;
          for (let j = 0; j < rr; j++)
            for (let i = 0; i < c; i++) {
              const x = M + i * s,
                y = a1 + j * sy;
              leaf(x, y, s, sy, (i + j) % 2 === 0, byL[turn % 2 ? 0 : (j + i) % 2]);
              if (turn < 2) dot(x + s / 2, y + sy / 2, Math.min(s, sy) / 2, byL[2], mul);
              else leaf(x, y, s, sy, (i + j) % 2 === 1, byL[2]);
            }
        }
      } else if (mode === 0) {
        /* circles on a measured plan: equal sizes, even overlaps, edges on the margins */
        const cir = (x, y, r, i) => {
            const f = inks[i % 3],
              c = `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"`;
            art += `${c} ${mul}/>`;
            if (pale(f)) veil += `${c} opacity="0.45"/>`;
          },
          plan = R.art.i(0, 3),
          lap = R.art.pick([0.72, 0.8]);
        if (plan === 0) {
          const k = 3,
            r = Math.min(aw / (2 + (k - 1) * 2 * lap), ah / 2),
            sy = (ah - 2 * r) / (k - 1),
            dir = R.art.chance(0.5);
          for (let i = 0; i < k; i++)
            cir(M + r + i * ((aw - 2 * r) / (k - 1)), a1 + r + (dir ? i : k - 1 - i) * sy, r, i);
        } else if (plan === 1) {
          const c = 4,
            r = aw / (2 + (c - 1) * 2 * lap),
            rr = Math.max(1, Math.floor((ah / r - 2) / (2 * lap)) + 1),
            sy = rr > 1 ? (ah - 2 * r) / (rr - 1) : 0;
          for (let y = 0; y < rr; y++)
            for (let x = 0; x < c; x++)
              cir(M + r + x * 2 * r * lap, rr > 1 ? a1 + r + y * sy : a1 + ah / 2, r, x + y);
        } else if (plan === 2) {
          /* rows laid like brickwork */
          const c = 3,
            r = aw / (2 + (c - 0.5) * 2 * lap),
            rr = Math.max(2, Math.floor((ah / r - 2) / (1.732 * lap)) + 1),
            q = Math.min(r, ah / (2 + (rr - 1) * 1.732 * lap)),
            sx = (aw - 2 * q) / (c - 0.5),
            sy = (ah - 2 * q) / (rr - 1);
          for (let y = 0; y < rr; y++)
            for (let x = 0; x < c; x++) cir(M + q + (x + (y % 2) / 2) * sx, a1 + q + y * sy, q, x + y * 2);
        } else {
          const r = Math.min(ah / (2 + 1.732 * lap), aw / (2 + 2 * lap)),
            cx = M + aw / 2,
            cy = a1 + ah / 2,
            d2 = r * lap;
          const up2 = R.art.chance(0.5) ? 1 : -1,
            h2 = d2 * 1.732;
          [
            [-d2, (h2 / 2) * up2],
            [d2, (h2 / 2) * up2],
            [0, (-h2 / 2) * up2],
          ].forEach(([x, y], i) => cir(cx + x, cy + y, r, i));
        }
      } else if (mode === 1) {
        const c = Math.max(3, Math.round(aw / (ah / R.art.pick([2, 3])))),
          s = aw / c,
          rr = Math.round(ah / s),
          sy = ah / rr;
        for (let r = 0; r < rr; r++)
          for (let q = 0; q < c; q++) {
            const x = M + q * s,
              y = a1 + r * sy,
              u = R.art.i(0, 6),
              f = inks[(r * 2 + q + R.art.i(0, 1)) % 3],
              f2 = inks[(r + q * 2 + 1) % 3];
            const arc = (X, Y, A1, B1, C1, D1) =>
              P(`M${n(X)} ${n(Y)}L${n(A1)} ${n(B1)}A${n(s)} ${n(sy)} 0 0 1 ${n(C1)} ${n(D1)}Z`, f, mul);
            if (u === 0) art += arc(x, y + sy, x, y, x + s, y + sy);
            else if (u === 1) art += arc(x, y, x + s, y, x, y + sy);
            else if (u === 2)
              art +=
                P(
                  `M${n(x)} ${n(y + sy / 2)}A${n(s / 2)} ${n(sy / 2)} 0 0 1 ${n(x + s)} ${n(y + sy / 2)}Z`,
                  f,
                  mul,
                ) +
                P(`M${n(x)} ${n(y + sy)}A${n(s / 2)} ${n(sy / 2)} 0 0 1 ${n(x + s)} ${n(y + sy)}Z`, f2, mul);
            else if (u === 3)
              art +=
                B(x, y, s, sy, f2) +
                `<ellipse cx="${n(x + s / 2)}" cy="${n(y + sy / 2)}" rx="${n(Math.min(s, sy) * 0.36)}" ry="${n(Math.min(s, sy) * 0.36)}" fill="${bg}"/>`;
            else if (u === 4) art += P(`M${n(x)} ${n(y)}L${n(x + s)} ${n(y + sy)}H${n(x)}Z`, f, mul);
            else if (u === 5)
              art += arc(x + s, y + sy, x, y + sy, x + s, y) + O(x + s * 0.74, y + sy * 0.74, s * 0.12, bg);
            else art += [0, 1, 2, 3].map((i) => B(x, y + (i * sy) / 4, s, sy / 8, f)).join('');
          }
      } else if (mode === 2) {
        /* level meters: every bar and segment sits on one shared grid */
        const N = R.art.pick([9, 11, 13]),
          s = aw / N,
          bw = s * 0.72,
          kind = R.art.i(0, 1),
          f1 = R.art.r(0.35, 0.6),
          f2 = R.art.r(0.9, 1.5),
          ph = R.art.r(0, 6),
          level = (i) => 0.5 + 0.3 * Math.sin(i * f1 + ph) + 0.18 * Math.sin(i * f2 + ph * 2);
        if (kind === 0) {
          const seg = Math.max(8, Math.round(ah / (s * 0.42))),
            sh = ah / seg,
            sgH = sh * 0.72;
          for (let i = 0; i < N; i++) {
            const lv = Math.max(3, Math.min(seg - 2, Math.round(level(i) * seg))),
              x = M + i * s + (s - bw) / 2,
              bar = (q, f) => {
                art += B(x, a2 - (q + 1) * sh + (sh - sgH) / 2, bw, sgH, f, n(Math.min(sgH / 2, 7)));
              };
            for (let q = 0; q < lv; q++) bar(q, inks[q < seg * 0.45 ? 0 : q < seg * 0.7 ? 1 : 2]);
            bar(Math.min(seg - 1, lv + 1), inks[2]);
          }
        } else {
          const u = ah / 24,
            mid = a1 + ah / 2;
          for (let i = 0; i < N; i++) {
            const h = Math.max(3, Math.min(12, Math.round(level(i) * 12))),
              x = M + i * s + (s - bw) / 2;
            [
              [h, 0],
              [Math.round(h * 0.62), 1],
              [Math.round(h * 0.28), 2],
            ].forEach(([q, k]) => {
              if (q > 0) art += B(x, mid - q * u, bw, 2 * q * u, inks[k], n(bw / 2));
            });
          }
        }
      } else {
        /* half-rainbows whose centres sit a whole number of rings apart, so the lines mesh */
        const alt = R.art.chance(0.5),
          step = R.art.pick([5, 6]),
          s = Math.min(alt ? ah / 2 : ah, aw / (2 + (2 * step) / 8)),
          two = !alt && ah >= 1.9 * s,
          pit = s / 8,
          cx = M + aw / 2,
          base = alt || two ? a1 + ah / 2 : a1 + ah / 2 + s / 2;
        let q = '';
        for (let i = 0; i < 8; i++) {
          const r2 = s - i * pit,
            r1 = r2 - pit / 2;
          q += `M${n(-r2)} 0A${n(r2)} ${n(r2)} 0 0 1 ${n(r2)} 0H${n(r1)}A${n(r1)} ${n(r1)} 0 0 0 ${n(-r1)} 0Z`;
        }
        const half = (k, dn, f) => {
          art += `<g ${mul} transform="translate(${n(cx + (k - 1) * step * pit)} ${n(base)})${dn ? ' scale(1 -1)' : ''}">${P(q, f)}</g>`;
          if (pale(f))
            veil += `<g opacity="0.45" transform="translate(${n(cx + (k - 1) * step * pit)} ${n(base)})${dn ? ' scale(1 -1)' : ''}">${P(q, f)}</g>`;
        };
        for (let k = 0; k < 3; k++) {
          half(k, alt && k === 1, inks[k]);
          if (two) half(k, true, inks[(k + 1) % 3]);
        }
      }
      {
        const drawn = A.clip(
          bleed ? `M0 0H${W}V${n(a2)}H0Z` : `M${M} ${n(a1)}h${aw}v${n(ah)}h${-aw}Z`,
          art + veil,
        );
        g += flip ? G(`translate(0 ${H}) scale(1 -1)`, drawn) : drawn;
      }
      const t = mk(0, ink);
      g += G(`translate(0 ${n(ty - t.y1)})`, t.svg);
      if (s0)
        g += SZ.para(over, {
          font: sf,
          size: 31 * Math.sqrt(SZ.near),
          x: M,
          y: ty + th + 32,
          width: W - 2 * M,
          lead: 1.3,
          fill: ink,
        }).svg;
      g += info(infoY).svg;
      return sheet(
        bg,
        `<g style="isolation:isolate"><rect width="${W}" height="${H}" fill="${bg}"/>${g}</g>`,
      );
    },
  };
})();
