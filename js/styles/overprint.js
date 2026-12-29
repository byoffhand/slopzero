/* Overprint: large plain shapes in transparent inks, with a strict grid of type. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    n = SZ.n,
    { P, O, B, G } = A;
  const { lines, sheet, cellSize, hue } = SZ.kit;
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
      box.length = 0;
      if (!cells.length) return { svg: '', y2: y };
      const q = SZ.kit.details(d, { x: M, w: W - 2 * M, y, bold: 'schibsted', font: sf, fill: ink, rule: 4 });
      box.push([M, y, W - M, q.y2]);
      return q;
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
        track: tight ? 0 : tf === 'bricolage' ? -0.008 : -0.025,
        fill: ink,
      }),
      th = t.y2 - t.y1,
      i0 = info(0).y2,
      more = (y) => SZ.para(over, { font: sf, size: 35, x: M, y, width: W - 2 * M, lead: 1.3, fill: ink }),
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

  const PRINTS = ['printMeadow', 'printDusk', 'printCoast', 'printBerry', 'printMoss', 'printLilac'];
  SZ.styles.overprint = {
    name: 'Overprint',
    ground: [],
    palettes: PRINTS,
    make(d, R, p, cast) {
      const night = R.art.chance(0.22),
        kind = R.art.pick([
          ...['montage', 'montage', 'montage', 'giant', 'giant', 'giant', 'giant'],
          ...['rings', 'rings', 'rings', 'petals', 'petals', 'petals', 'nested', 'grids'],
        ]),
        bleed = kind === 'giant' || kind === 'rings';
      SZ.note(
        'art',
        night
          ? 'Glowing dots'
          : {
              montage: 'Montage',
              giant: 'Giant circles',
              rings: 'Crossing rings',
              petals: 'Petals',
              nested: 'Nested dots',
              grids: 'Dot grids',
            }[kind],
      );
      p =
        hue(
          R,
          kind === 'montage' && !night
            ? ['montage']
            : kind === 'rings'
              ? [...PRINTS, 'printBazaar', 'printBazaar']
              : PRINTS,
          ['linen', 'cyanotype', 'bone', 'rosewood', 'mint', 'lemon', 'sky', 'lilac', 'brick'],
          [],
        ) || p;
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
        inks = R.colour.shuffle(
          [...new Set([p.a, p.c, p.b, p.bg])].filter((c) => C.contrast(c, bg) > 1.35 && c !== ink),
        );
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
        info = (y) =>
          L.when.length + L.where.length + L.fine.length
            ? SZ.kit.details(d, { x: M, w: W - 2 * M, y, bold: 'schibsted', font: sf, fill: ink, rule: 4 })
            : { svg: '', y2: y };
      let give = 0;
      const mk = (y, fill) =>
        SZ.rag(d.title, {
          font: tf,
          x: M,
          y,
          width: W - 2 * M,
          maxH: 330 * Y,
          maxLines: 4,
          maxSize: give || (tight ? 230 : 160) * Math.max(1, Y),
          lead: tight ? 0.88 : 0.96,
          track: tight ? 0 : tf === 'bricolage' ? -0.008 : -0.025,
          fill,
        });
      let t0 = mk(0),
        th = t0.y2 - t0.y1;
      const i0 = info(0).y2,
        s0 = over.length
          ? SZ.para(over, {
              font: sf,
              size: 35 * Math.sqrt(SZ.near),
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
      /* petals are drawn on squares. Four across is best, and the headline gives a little so that whole rows fit */
      let across = 4,
        down = 0;
      if (kind === 'petals') {
        const w = W - 2 * M,
          rest = H - 2 * M - (s0 ? s0 + 32 : 0) - i0 - 90,
          full = t0.size,
          tried = [1, 0.94, 0.88, 0.82, 0.76, 0.7].map((q) => {
            give = full * q;
            const t = mk(0);
            return { q, t, h: t.y2 - t.y1 };
          });
        let least = 1e9;
        for (const { q, t, h } of tried)
          for (const c of [4, 3, 5, 6, 7, 8]) {
            const r = Math.floor((rest - h) / (w / c)),
              cost = rest - h - (r * w) / c + Math.abs(c - 4) * w * 0.045 + (1 - q) * th * 0.5;
            if (r >= (c < 8 ? 2 : 1) && cost < least) {
              least = cost;
              across = c;
              down = r;
              give = full * q;
              t0 = t;
            }
          }
        if (least === 1e9) give = 0;
        th = t0.y2 - t0.y1;
      }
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
      {
        const turn = R.art.i(0, 3),
          dot = (x, y, r, f, m) => {
            art += O(x, y, r, f, m);
          };
        const byL = inks.slice(0, 3).sort((a, b) => C.contrast(b, bg) - C.contrast(a, bg));
        if (kind === 'montage') {
          /* a poster-school collage: a few plain shapes, each touching or crossing the next on purpose, black last */
          const w = aw,
            h = ah,
            x = (v) => M + v,
            y = (v) => a1 + v,
            S0 = Math.min(w, h),
            [r1, r2, r3] = [p.a, p.b, p.c],
            put = (d, f) => {
              art += P(d, f, mul);
            },
            half = (cx, cy, r, a, f) =>
              put(
                `M${n(cx - r * Math.cos(a))} ${n(cy - r * Math.sin(a))}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}Z`,
                f,
              );
          const which = turn % 3;
          if (which === 0) {
            const r = Math.min(h * 0.4, w * 0.3),
              cx = x(r * 1.05),
              cy = y(h * 0.5);
            dot(cx, cy, r, r1, mul);
            const bw = w * 0.13;
            put(`M${n(cx + r * 0.35)} ${n(a1)}h${n(bw)}v${n(h)}h${n(-bw)}Z`, r2);
            const hr = Math.min(h * 0.5, w * 0.3);
            half(x(w - hr), y(h), hr, 0, r3);
            half(x(w - hr), y(h), hr * 0.5, 0, r1);
            for (let i = 0; i < 5; i++)
              art += B(
                cx + r * 0.35 + bw + 14,
                a1 + i * h * 0.062,
                x(w) - (cx + r * 0.35 + bw + 14),
                h * 0.028,
                ink,
              );
            art += O(cx, cy, r * 0.2, ink);
          } else if (which === 1) {
            const cx = x(w * 0.5),
              cy = y(h * 0.5),
              r = Math.min(h * 0.44, w * 0.34),
              id = SZ.id();
            let q = '';
            const bar = (dx, dy, l, t, f, m) =>
              (q += `<rect x="${n(dx)}" y="${n(dy)}" width="${n(l)}" height="${n(t)}" fill="${f}" ${m ? mul : ''}/>`);
            q += `<circle r="${n(r)}" fill="${r3}" ${mul}/>`;
            bar(-w * 0.62, -r * 0.62, w * 0.9, r * 0.34, r1, 1);
            bar(-w * 0.2, -r * 0.12, w * 0.85, r * 0.34, r2, 1);
            bar(-w * 0.55, r * 0.42, w * 0.75, r * 0.12, ink);
            bar(-w * 0.4, r * 0.64, w * 0.75, r * 0.12, ink);
            bar(-w * 0.25, r * 0.86, w * 0.75, r * 0.12, ink);
            q += `<circle cx="${n(r * 0.62)}" cy="${n(-r * 0.45)}" r="${n(r * 0.26)}" fill="${ink}"/>`;
            art += `<clipPath id="${id}"><path d="M${M} ${n(a1)}h${n(w)}v${n(h)}h${n(-w)}Z"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${n(cx)} ${n(cy)}) rotate(-32)">${q}</g></g>`;
          } else {
            const u = Math.min(w / 5, h / 3),
              y0 = a1 + (h - 3 * u) / 2,
              X = (i) => M + (w - 5 * u) / 2 + i * u,
              Yv = (j) => y0 + j * u;
            put(
              `M${n(X(0))} ${n(Yv(0))}h${n(2 * u)}a${n(2 * u)} ${n(2 * u)} 0 0 1 ${n(-2 * u)} ${n(2 * u)}Z`,
              r2,
            );
            dot(X(2), Yv(1.5), u, r1, mul);
            put(`M${n(X(2))} ${n(Yv(3))}a${n(1.5 * u)} ${n(1.5 * u)} 0 0 1 ${n(3 * u)} 0Z`, r3);
            put(`M${n(X(3))} ${n(Yv(0))}h${n(2 * u)}v${n(2 * u)}Z`, r3);
            for (let i = 0; i < 4; i++) art += B(X(0), Yv(2.12 + i * 0.235), u * 1.55, u * 0.11, ink);
            for (const q of [1, 0.66, 0.33])
              art += `<path d="M${n(X(5) - u * q)} ${n(Yv(3))}a${n(u * q)} ${n(u * q)} 0 0 1 ${n(u * q)} ${n(-u * q)}" fill="none" stroke="${ink}" stroke-width="${n(u * 0.1)}"/>`;
            art += O(X(3.5), Yv(1.05), u * 0.2, ink);
          }
        } else if (kind === 'grids') {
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
          /* three circles, never more: two over one, or one over two */
          const w = W,
            h = a2,
            cir = (x, y, r, i) => {
              const f = inks[i % 3];
              dot(x, y, r, f, mul);
              if (pale(f)) veil += O(x, y, r, f, 'opacity="0.45"');
            };
          const r = w * 0.36,
            s = r * 1.44;
          /* two over one needs height; on a short sheet the upper circle would hardly show */
          if (turn % 2 && h > r * 2.5) {
            cir(w / 2 - s / 2, h - r, r, 0);
            cir(w / 2 + s / 2, h - r, r, 1);
            cir(w / 2, h - r - s * 0.866, r, 2);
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
          /* two different inks, so a set of two colours shows both */
          const other = byL.find(
            (f) => f !== byL[0] && Math.hypot(...C.lab(f).map((v, i) => v - C.lab(byL[0])[i])) > 0.12,
          );
          arc(...c2[0], byL[0]);
          arc(...c2[1], other || byL[1]);
        } else {
          /* petals: one quarter-round, turned by rule, then printed again over circles in a second ink */
          /* the squares stay square, so circles stay round */
          const c = across,
            s = aw / c,
            rr = Math.max(1, down),
            sy = s,
            /* what is left over goes beside the words, so the pattern keeps to the margin */
            y0 = a1 + Math.max(0, ah - rr * s) * (split ? 0.5 : high ? 1 : 0),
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
                y = y0 + j * sy;
              leaf(x, y, s, sy, (i + j) % 2 === 0, byL[turn % 2 ? 0 : (j + i) % 2]);
              if (turn < 2) dot(x + s / 2, y + sy / 2, Math.min(s, sy) / 2, byL[2], mul);
              else leaf(x, y, s, sy, (i + j) % 2 === 1, byL[2]);
            }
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
          size: 35 * Math.sqrt(SZ.near),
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
