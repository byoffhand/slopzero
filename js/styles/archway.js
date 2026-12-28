/* Archway: bent lettering over a window onto a scene. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, S, B, G } = A;
  const { up, lines, row, starMark, sheet, warm, views } = SZ.kit;
  let W, H, Y;
  SZ.onSheet((s) => ({ W, H, Y } = s));

  /* the scene sits in an arched window */
  const framed = function (d, R, p) {
    const L = lines(d),
      bg = p.isDark ? p.bg : R.colour.chance(0.5) ? p.dark : p.bg,
      pale = C.on(bg, [p.light, p.ink, p.dark], 4.5),
      acc = C.on(bg, [p.a, p.b, p.c, pale], 3),
      tf = R.type.pick(['anton', 'alfa', 'holtwood', 'bowlby', 'caprasimo', 'sofia', 'chango']),
      sf = R.type.pick(['league', 'barlow', 'sofia']),
      M = 62;
    let g = '',
      y = 74;
    const wide = (s, yy, col, sz) => {
      const g0 = SZ.outline(sf, up(s), 0),
        adv = (W - 2 * M - (g0.w * sz) / 100) / Math.max(1, s.length - 1) / sz;
      return T(up(s), {
        font: sf,
        size: sz,
        track: Math.max(0.02, Math.min(0.62, adv)),
        x: W / 2,
        y: yy,
        anchor: 'm',
        fill: col,
        maxW: W - 2 * M,
      });
    };
    if (d.kicker) {
      const k = wide(d.kicker, y + 34, acc, 44);
      g += k.svg;
      y = k.y2 + 24;
    }
    const rise = R.layout.free ? R.layout.pick([85, 20, -55]) : R.layout.r(70, 100),
      t = SZ.stack(up(d.title), {
        font: tf,
        x: M,
        y: 0,
        width: W - 2 * M,
        maxH: 300 * Y,
        maxLines: 3,
        gap: 18,
        track: 0.01,
        ratio: 2,
      });
    SZ.note(
      'layout',
      rise > 60 ? 'Arched window' : rise > 0 ? 'Straight window' : 'Dipped window',
      rise > 60 ? 'arch' : rise,
    );
    const x0 = t.x1,
      ww = t.x2 - t.x1,
      k = (W - 2 * M) / ww,
      th = t.y2;
    /* top edge flat, bottom edge follows the arch */
    const bend = (x, yy) => {
      const X = M + (x - x0) * k,
        u = (X - W / 2) / (W / 2 - M);
      return [X, y + yy * (1 + (rise / th) * (u * u))];
    };
    for (const it of t.items) g += P(SZ.d(SZ.map(SZ.dice(it.cmds, 9), bend)), pale);
    let yb = y + th;
    const curve = (yy) => (x) => {
      const u = (x - W / 2) / (W / 2 - M);
      return yy + rise * u * u;
    };
    if (L.support.length) {
      const s = wide(L.support.join(' + '), 0, acc, 40),
        f = curve(yb + 58);
      g += P(SZ.d(SZ.map(SZ.dice(s.cmds, 6), (x, yy) => [x, f(x) + yy])), acc);
      yb += 64;
    }
    /* window */
    const foot = [L.when, L.where, L.fine].filter((q) => q.length),
      fh = foot.length ? 34 + foot.reduce((s, q, i) => s + [58, 46, 34][i], 0) : 40,
      wy = yb + 22,
      wb = H - 44 - fh,
      f = curve(wy);
    let top = `M${M} ${n(f(M))}`;
    for (let i = 1; i <= 40; i++) {
      const x = M + ((W - 2 * M) * i) / 40;
      top += `L${n(x)} ${n(f(x))}`;
    }
    const win = top + `V${n(wb)}H${M}Z`;
    const sky = C.on(bg, R.colour.shuffle([p.b, p.a, p.light]), 1.7),
      rest = p.all.filter((c) => c !== sky && c !== bg).sort((a, b) => C.L(a) - C.L(b)),
      dark = bg === p.dark ? bg : p.dark,
      mid =
        rest.find((c) => C.contrast(c, sky) > 1.4 && C.contrast(c, dark) > 1.7 && c !== p.light) ||
        C.mix(sky, dark, 0.42),
      sun =
        warm(rest).find((c) => c !== mid && C.contrast(c, sky) > 1.25 && C.contrast(c, dark) > 1.7) ||
        p.light;
    g +=
      A.clip(
        win,
        A.scene(
          sceneOf(R, A.views.arched),
          R.art,
          M,
          wy - 4,
          W - 2 * M,
          wb - wy + 4,
          {
            sky,
            far: C.mix(mid, sun, 0.5),
            mid,
            dark,
            light: p.light === sky ? C.mix(sky, '#ffffff', 0.6) : p.light,
            sun,
            guest: C.mix(p.light, sun, 0.15),
          },
          { sun: true, guest: d.topics.includes('cat') ? 'cat' : null },
        ) + A.wear(R.art, sky, 260, [M, wy, W - 2 * M, wb - wy]),
      ) + S(win, pale, 6);
    let fy = wb + 20;
    foot.forEach((q, i) => {
      const sz = [54, 40, 29][i];
      fy += SZ.capH(sf, sz) + (i ? 14 : 12);
      const s = row(q.map(up), {
        font: sf,
        size: sz,
        track: 0.03,
        x: W / 2,
        y: fy,
        anchor: 'm',
        maxW: W - 2 * M,
        fill: i === 0 ? pale : i === 1 ? C.on(bg, [acc], 4.5) : pale,
        mark: starMark(acc, 5, 0.4),
      });
      g += s.svg;
    });
    return sheet(bg, g + A.wear(R.art, bg, 700) + S(`M30 30H${W - 30}V${H - 30}H30Z`, acc, 4));
  };

  const sceneOf = (R, list) => {
    const k = R.art.pick(views(list));
    SZ.note('art', A.viewName(k));
    return k;
  };
  const sceneCols = (p, bg, sky) => {
    const rest = p.all.filter((c) => c !== sky && c !== bg).sort((a, b) => C.L(a) - C.L(b)),
      dark = bg === p.dark ? bg : p.dark,
      mid =
        rest.find((c) => C.contrast(c, sky) > 1.4 && C.contrast(c, dark) > 1.7 && c !== p.light) ||
        C.mix(sky, dark, 0.42),
      sun =
        warm(rest).find((c) => c !== mid && C.contrast(c, sky) > 1.25 && C.contrast(c, dark) > 1.7) ||
        p.light;
    return {
      sky,
      dark,
      s: {
        sky,
        far: C.mix(mid, sun, 0.5),
        mid,
        dark,
        light: p.light === sky ? C.mix(sky, '#ffffff', 0.6) : p.light,
        sun,
        guest: C.mix(p.light, sun, 0.15),
      },
    };
  };
  /* small capitals let out to the full measure */
  const spread = (sf, s, yy, col, sz, M) => {
    const g0 = SZ.outline(sf, up(s), 0),
      adv = (W - 2 * M - (g0.w * sz) / 100) / Math.max(1, s.length - 1) / sz;
    return T(up(s), {
      font: sf,
      size: sz,
      track: Math.max(0.02, Math.min(0.62, adv)),
      x: W / 2,
      y: yy,
      anchor: 'm',
      fill: col,
      maxW: W - 2 * M,
    });
  };
  const archFont = (R) =>
    R.type.pick(['anton', 'alfa', 'holtwood', 'bowlby', 'caprasimo', 'sofia', 'chango']);
  const archFoot = (L, sf, y, M, c1, c2, mark) => {
    let g = '';
    [L.when, L.where, L.fine]
      .filter((q) => q.length)
      .forEach((q, i) => {
        const sz = [54, 40, 29][i];
        y += SZ.capH(sf, sz) + (i ? 15 : 0);
        g += row(q.map(up), {
          font: sf,
          size: sz,
          track: 0.03,
          x: W / 2,
          y,
          anchor: 'm',
          maxW: W - 2 * M,
          fill: i === 1 ? c2 : c1,
          mark: starMark(mark, 5, 0.4),
        }).svg;
      });
    return { svg: g, y };
  };
  /* no window: the sky is the sheet, and the land runs down into the words */
  const openAir = function (d, R, p) {
    const L = lines(d),
      dark = p.dark,
      sky = C.on(dark, R.colour.shuffle([p.b, p.a, p.c]).concat(p.light), 2.6),
      c = sceneCols(p, dark, sky),
      tf = archFont(R),
      sf = R.type.pick(['league', 'barlow', 'sofia']),
      M = 54,
      head = C.on(sky, [p.light, dark], 3),
      small = C.on(sky, [head, dark, p.light], 4.5);
    let g = '',
      y = 66;
    if (d.kicker) {
      const k = spread(sf, d.kicker, y + 34, small, 44, M);
      g += k.svg;
      y = k.y2 + 24;
    }
    const t = SZ.stack(up(d.title), {
        font: tf,
        x: M,
        y: 0,
        width: W - 2 * M,
        maxH: 330 * Y,
        maxLines: 3,
        gap: 18,
        track: 0.01,
        ratio: 2,
      }),
      k = (W - 2 * M) / (t.x2 - t.x1),
      th = t.y2,
      /* a gentle curve: no letter grows by more than a fifth */
      rise = Math.min(R.layout.r(48, 62), th * 0.2),
      U = (x) => (x - W / 2) / (W / 2 - M);
    const bend = (x, yy) => {
      const X = M + (x - t.x1) * k,
        u = U(X);
      return [X, y + yy * (1 + (rise / th) * u * u)];
    };
    for (const it of t.items) g += P(SZ.d(SZ.map(SZ.dice(it.cmds, 9), bend)), head);
    let yb = y + th;
    if (L.support.length) {
      const s = spread(sf, L.support.join(' + '), 0, small, 38, M);
      g += P(
        SZ.d(
          SZ.map(SZ.dice(s.cmds, 6), (x, yy) => {
            const u = U(x);
            return [x, yb + 56 + rise * u * u + yy];
          }),
        ),
        small,
      );
      yb += 58;
    }
    const f0 = archFoot(
        L,
        sf,
        0,
        M,
        C.on(dark, [p.light], 4.5),
        C.on(dark, [c.s.sun, sky, p.light], 4.5),
        c.s.sun,
      ),
      wb = H - 58 - f0.y - 24,
      wy = yb + 24 + rise;
    return sheet(
      sky,
      A.clip(
        `M0 0H${W}V${n(wb + 1)}H0Z`,
        A.scene(
          sceneOf(R, ['lake', 'farm', 'village', 'desert', 'camp', 'canyon']),
          R.art,
          0,
          wy,
          W,
          wb - wy,
          c.s,
          { sun: true, guest: d.topics.includes('cat') ? 'cat' : null },
        ),
      ) +
        B(0, wb, W, H - wb, dark) +
        g +
        G(`translate(0 ${n(wb + 24)})`, f0.svg) +
        A.wear(R.art, sky, 420),
    );
  };

  /* codes chosen by hand keep the window */
  const kept = ['jxtk', 'bceb', 'hxxs'];
  SZ.styles.archway = {
    name: 'Archway',
    palettes: ['oxblood', 'pine', 'lagoon', 'midnight', 'mustard', 'clay', 'tomato', 'plum', 'forest'],
    make(d, R0, p, cast) {
      const old = (seed) => kept.includes(seed) || SZ.rng(`${seed}:archway:new-pick`).f() > 0.36,
        R = cast.streams(old, R0),
        win = old(cast.seed('layout'));
      if (!win) SZ.note('layout', 'Picture edge to edge', 'open');
      return (win ? framed : openAir)(d, R, p);
    },
  };
})();
