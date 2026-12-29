/* Archway: bent lettering over a window onto a scene. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, S, B, G } = A;
  const { up, lines, row, starMark, sheet, views, setOf } = SZ.kit;
  let W, H, Y;
  SZ.onSheet((s) => ({ W, H, Y } = s));

  /* colour sets for the pictures. Each names what it colours, so a tree is never sky blue by accident */
  const light = {
    mesa: {
      sky: '#cf4030',
      sun: '#f8ecd4',
      light: '#f8ecd4',
      far: '#f0c98a',
      mid: '#e6a43a',
      land: '#8c4a2f',
      dark: '#141a3a',
      acc: '#e6a43a',
    },
    alpine: {
      sky: '#b5dbea',
      sun: '#ffc94d',
      light: '#fffaf0',
      far: '#7ea4bd',
      mid: '#4c9270',
      land: '#2f7358',
      dark: '#123c38',
      water: '#4c95bd',
      acc: '#d8452e',
      wall: '#f0c98a',
    },
    night: {
      sky: '#1f2d5e',
      sun: '#f9d774',
      light: '#f8f0dc',
      far: '#51689f',
      mid: '#3b5188',
      land: '#223a63',
      dark: '#0e1734',
      water: '#3a5fa8',
      acc: '#ee7640',
      wall: '#c9d3e8',
    },
    harvest: {
      sky: '#f7dc9b',
      sun: '#ee7f35',
      light: '#fff8e6',
      far: '#b9b35a',
      mid: '#7f9a45',
      land: '#e0a63d',
      row: '#a8622b',
      dark: '#38261a',
      acc: '#b9321f',
      wall: '#f0c98a',
    },
    seaside: {
      sky: '#f8e6c8',
      sun: '#f2674a',
      light: '#fffaf0',
      far: '#8fc7c5',
      mid: '#2f8ba0',
      land: '#2f8ba0',
      dark: '#123d55',
      water: '#48a3b3',
      acc: '#e0503a',
      wall: '#f3b94f',
    },
    sunset: {
      sky: '#ff9d6e',
      sun: '#fff0c2',
      light: '#ffe2b8',
      far: '#b8506f',
      mid: '#7b3f7e',
      land: '#7b3f7e',
      dark: '#2c1745',
      water: '#e0637a',
      acc: '#ffd25a',
      wall: '#b8506f',
    },
    woods: {
      sky: '#e6edd2',
      sun: '#f5bf45',
      light: '#fbf8e8',
      far: '#a5c598',
      mid: '#5f9870',
      land: '#356b4c',
      dark: '#143a2c',
      water: '#8fc0c4',
      acc: '#d2562f',
    },
    nordic: {
      sky: '#24478f',
      sun: '#f2b63e',
      light: '#f9efda',
      far: '#8fc0dc',
      mid: '#2f7a5c',
      land: '#3f8f6a',
      dark: '#13244c',
      acc: '#d8452e',
    },
    linen: {
      sky: '#f4e8d3',
      sun: '#eda73a',
      light: '#fffaf0',
      far: '#8fb8c4',
      mid: '#4f8a6d',
      land: '#4f8a6d',
      dark: '#24365c',
      acc: '#cf3f2c',
    },
    dawn: {
      sky: '#f6c9bd',
      sun: '#fff3d9',
      light: '#fff8ea',
      far: '#c98593',
      mid: '#93506a',
      land: '#6b3553',
      dark: '#40203c',
      water: '#a8627c',
      acc: '#c8412f',
      wall: '#f3c06a',
    },
  };
  /* the sets that suit each picture, the best of them first */
  const suits = {
    village: ['alpine', 'alpine', 'dawn', 'woods'],
    folkvillage: ['nordic', 'linen'],
    lake: ['alpine', 'dawn', 'woods'],
    farm: ['harvest', 'harvest', 'alpine'],
    desert: ['sunset', 'mesa'],
    canyon: ['mesa', 'sunset'],
    forest: ['woods', 'night', 'woods'],
    harbour: ['seaside', 'seaside', 'alpine'],
    tropics: ['sunset', 'seaside'],
    sea: ['seaside', 'sunset', 'night'],
    city: ['night', 'sunset'],
    camp: ['night'],
  };
  /* some subjects lean towards a picture, though any of them may turn up */
  const leans = {
    music: ['city', 'desert', 'forest', 'sea', 'tropics'],
    food: ['farm', 'canyon', 'harbour', 'farm'],
    library: ['village', 'folkvillage', 'lake', 'village'],
    garden: ['farm', 'forest', 'folkvillage', 'lake'],
    shop: ['harbour', 'folkvillage', 'village'],
    craft: ['folkvillage', 'farm', 'lake'],
    party: ['camp', 'tropics', 'desert'],
    sport: ['lake', 'canyon', 'forest'],
  };
  /* the headline fills the measure without its letters being pulled wide: a short one in a wide face
     first gets a little more height, then more air between its letters, and only then stops short of the edges */
  const headline = (d, tf, M, maxH) => {
    /* a narrow face can widen a good deal and still look drawn that way; a wide one can't */
    const most = tf === 'sofia' ? 1.5 : 1.08;
    let t, k;
    for (const [tall, track] of [
      [1, 0.02],
      [1.1, 0.02],
      [1.18, 0.02],
      [1.18, 0.045],
      [1.18, 0.07],
    ]) {
      t = SZ.stack(up(d.title), {
        font: tf,
        x: M,
        y: 0,
        width: W - 2 * M,
        maxH: maxH * tall,
        maxLines: 3,
        gap: 26,
        track,
        ratio: 1.55,
      });
      k = (W - 2 * M) / (t.x2 - t.x1);
      if (k < most) break;
    }
    return { t, k: Math.min(k, most + 0.02) };
  };
  const scene = (d, R, open) => {
    const list = Object.keys(suits).concat(...d.topics.map((t) => leans[t] || []).map((l) => [...l, ...l])),
      k = R.art.pick(views(list));
    SZ.note('art', A.viewName(k));
    const sets = suits[k].map((q) => {
      const z = light[q];
      return { bg: open ? z.sky : z.dark, ink: open ? z.dark : z.light, ...z };
    });
    return { k, z: setOf(R, sets) };
  };

  /* support lines keep their size and break into even lines */
  const balance = (font, parts, size, w) => {
    const wd = (q) => (SZ.outline(font, up(q), 0.05).w * size) / 100,
      out = [];
    let joined = false;
    for (const p of parts) {
      const last = out[out.length - 1];
      if (last && !joined && wd(last + '  ·  ' + p) <= w) {
        out[out.length - 1] = last + '  ·  ' + p;
        continue;
      }
      const wrap = (m) => {
        const o = [];
        let l = '';
        for (const v of p.split(' ')) {
          if (l && wd(l + ' ' + v) > m) {
            o.push(l);
            l = v;
          } else l = l ? l + ' ' + v : v;
        }
        return [...o, l];
      };
      let r = wrap(w);
      for (let m = w * 0.95; m > w * 0.3; m *= 0.95) {
        const t = wrap(m);
        if (t.length > r.length) break;
        r = t;
      }
      joined = r.length > 1;
      out.push(...r);
    }
    return out;
  };
  /* the scene sits in an arched window */
  const framed = function (d, R) {
    const L = lines(d),
      { k: view, z } = scene(d, R, false),
      bg = z.dark,
      pale = C.on(bg, [z.light], 4.5),
      acc = C.on(bg, [z.sun, z.acc, pale], 4.5),
      tf = R.type.pick(['alfa', 'holtwood', 'archivo', 'rubik', 'ultra', 'sofia']),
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
    const rise = 46,
      { t, k } = headline(d, tf, M, 310 * Y);
    SZ.note('layout', 'Picture in a window', 'window');
    const mid = (t.x1 + t.x2) / 2,
      th = t.y2;
    /* top edge flat, bottom edge follows the arch */
    const bend = (x, yy) => {
      const X = W / 2 + (x - mid) * k,
        u = (X - W / 2) / (W / 2 - M);
      return [X, y + yy + rise * u * u];
    };
    for (const it of t.items) g += P(SZ.d(SZ.map(SZ.dice(it.cmds, 9), bend)), pale);
    let yb = y + th;
    const curve = (yy) => (x) => {
      const u = (x - W / 2) / (W / 2 - M);
      return yy + rise * u * u;
    };
    if (L.support.length) {
      for (const l of balance(sf, L.support, 38, (W - 2 * M) * 0.96)) {
        const s = T(up(l), {
            font: sf,
            size: 38,
            track: 0.05,
            x: W / 2,
            y: 0,
            anchor: 'm',
            fill: acc,
            maxW: W - 2 * M,
          }),
          f = curve(yb + 54);
        g += P(SZ.d(SZ.map(SZ.dice(s.cmds, 6), (x, yy) => [x, f(x) + yy])), acc);
        yb += 48;
      }
      yb += 12;
    }
    /* window */
    const foot = [L.when, L.where, L.fine].filter((q) => q.length),
      fh = foot.length ? 34 + foot.reduce((s, q, i) => s + [62, 54, 42][i], 0) : 40,
      wy = yb + 22,
      wb = H - 44 - fh,
      f = curve(wy);
    let top = `M${M} ${n(f(M))}`;
    for (let i = 1; i <= 40; i++) {
      const x = M + ((W - 2 * M) * i) / 40;
      top += `L${n(x)} ${n(f(x))}`;
    }
    const win = top + `V${n(wb)}H${M}Z`;
    g +=
      A.clip(
        win,
        A.scene(view, R.art, M, wy - 4, W - 2 * M, wb - wy + 4, z) +
          A.wear(R.art, z.sky, 60, [M, wy, W - 2 * M, wb - wy]),
      ) + S(win, pale, 6);
    let fy = wb + 20;
    foot.forEach((q, i) => {
      const sz = [58, 48, 36][i];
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
    return sheet(bg, g + A.wear(R.art, bg, 110) + S(`M30 30H${W - 30}V${H - 30}H30Z`, acc, 4));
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
  const archFont = (R) => R.type.pick(['alfa', 'holtwood', 'archivo', 'rubik', 'ultra', 'sofia']);
  const archFoot = (L, sf, y, M, c1, c2, mark) => {
    let g = '';
    [L.when, L.where, L.fine]
      .filter((q) => q.length)
      .forEach((q, i) => {
        const sz = [58, 48, 36][i];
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
  const openAir = function (d, R) {
    const L = lines(d),
      { k: view, z } = scene(d, R, true),
      dark = z.dark,
      sky = z.sky,
      tf = archFont(R),
      sf = R.type.pick(['league', 'barlow', 'sofia']),
      M = 54,
      head = C.on(sky, [z.light, dark], 3),
      small = C.on(sky, [head, dark, z.light], 4.5);
    let g = '',
      y = 66;
    if (d.kicker) {
      const k = spread(sf, d.kicker, y + 34, small, 44, M);
      g += k.svg;
      y = k.y2 + 24;
    }
    const { t, k } = headline(d, tf, M, 330 * Y),
      mid = (t.x1 + t.x2) / 2,
      th = t.y2,
      /* a gentle curve: no letter grows by more than a fifth */
      rise = 40,
      U = (x) => (x - W / 2) / (W / 2 - M);
    const bend = (x, yy) => {
      const X = W / 2 + (x - mid) * k,
        u = U(X);
      return [X, y + yy + rise * u * u];
    };
    for (const it of t.items) g += P(SZ.d(SZ.map(SZ.dice(it.cmds, 9), bend)), head);
    let yb = y + th;
    if (L.support.length) {
      for (const l of balance(sf, L.support, 38, (W - 2 * M) * 0.96)) {
        const s = T(up(l), {
          font: sf,
          size: 38,
          track: 0.05,
          x: W / 2,
          y: 0,
          anchor: 'm',
          fill: small,
          maxW: W - 2 * M,
        });
        g += P(
          SZ.d(
            SZ.map(SZ.dice(s.cmds, 6), (x, yy) => {
              const u = U(x);
              return [x, yb + 54 + rise * u * u + yy];
            }),
          ),
          small,
        );
        yb += 48;
      }
      yb += 10;
    }
    const f0 = archFoot(
        L,
        sf,
        0,
        M,
        C.on(dark, [z.light], 4.5),
        C.on(dark, [z.sun, sky, z.light], 4.5),
        z.sun,
      ),
      wb = H - 58 - f0.y - 24,
      wy = yb + 24 + rise;
    return sheet(
      sky,
      A.clip(`M0 0H${W}V${n(wb + 1)}H0Z`, A.scene(view, R.art, 0, wy, W, wb - wy, z)) +
        B(0, wb, W, H - wb, dark) +
        g +
        G(`translate(0 ${n(wb + 24)})`, f0.svg) +
        A.wear(R.art, sky, 90),
    );
  };

  SZ.styles.archway = {
    name: 'Archway',
    palettes: ['pine'],
    make(d, R, p) {
      const win = R.layout.chance(0.5);
      if (!win) SZ.note('layout', 'Picture edge to edge', 'open');
      return (win ? framed : openAir)(d, R);
    },
  };
})();
