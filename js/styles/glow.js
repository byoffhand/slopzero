/* Glow: a mesh gradient with real grain, and a quiet editorial headline. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { O, G } = A;
  const { lines, sheet, cellSize } = SZ.kit;
  let W, H, Y;
  SZ.onSheet((s) => ({ W, H, Y } = s));

  let grain;
  const grainURL = () => {
    if (grain) return grain;
    const c = document.createElement('canvas');
    c.width = c.height = 300;
    const x = c.getContext('2d'),
      im = x.createImageData(300, 300),
      q = SZ.rng('grain');
    for (let i = 0; i < im.data.length; i += 4) {
      const v = Math.max(0, Math.min(255, 128 + (q.f() + q.f() + q.f() - 1.5) * 150));
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
      im.data[i + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return (grain = c.toDataURL('image/png'));
  };
  /* the grain on its own, laid over whatever is drawn before it */
  SZ.grain = (op) => {
    const id = SZ.id();
    return `<pattern id="${id}" width="300" height="300" patternUnits="userSpaceOnUse"><image href="${grainURL()}" width="300" height="300"/></pattern><rect width="${W}" height="${H}" fill="url(#${id})" style="mix-blend-mode:soft-light" opacity="${op}"/>`;
  };
  SZ.mesh = function (R, cols, w, h) {
    const pts = cols.map((c, i) => ({
        x: R.r(-0.05, 1.05),
        y: ((i + R.r(0.1, 0.9)) / cols.length) * 1.33,
        c: C.lab(c),
        s: R.r(0.7, 1.4),
      })),
      a = R.r(0.08, 0.2),
      b = R.r(0, 6),
      e = R.r(0, 6),
      cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d'),
      im = ctx.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        let x = i / w,
          y = (j / h) * 1.33;
        const X = x + a * Math.sin(y * 4.2 + b),
          Y = y + a * Math.sin(x * 4.8 + e);
        let t = 0,
          l = 0,
          m = 0,
          k = 0;
        for (const p of pts) {
          const q = p.s / Math.pow((X - p.x) ** 2 + (Y - p.y) ** 2 + 0.012, 1.7);
          t += q;
          l += q * p.c[0];
          m += q * p.c[1];
          k += q * p.c[2];
        }
        const c = C.unlab([l / t, m / t, k / t]),
          o = (j * w + i) * 4;
        for (let z = 0; z < 3; z++) im.data[o + z] = Math.max(0, Math.min(1, c[z])) * 255 + R.f() * 1.2;
        im.data[o + 3] = 255;
      }
    ctx.putImageData(im, 0, 0);
    return {
      url: cv.toDataURL('image/png'),
      at: (x, y) => {
        const q = ctx.getImageData(Math.min(w - 1, x * w), Math.min(h - 1, y * h), 1, 1).data;
        return C.hex([q[0] / 255, q[1] / 255, q[2] / 255]);
      },
    };
  };

  const GLOWS = ['glowInk', 'glowPlum', 'glowPine', 'glowCream', 'glowPink', 'glowSky'];
  /* for the bands: flashes that stay in the background, and the two ends of a band's own shading, which the background never uses */
  const banded = {
    glowInk: [
      ['#3a4fc4', '#7a3fb0', '#1f6f9e'],
      ['#e2503a', '#ffc0a0'],
    ],
    glowPlum: [
      ['#8a3f9e', '#d1476f', '#4c2a86'],
      ['#c8452f', '#ffd58a'],
    ],
    glowPine: [
      ['#1f7a5c', '#2a8f8a', '#5a8f3a'],
      ['#e07a8a', '#ffe08a'],
    ],
    glowCream: [
      ['#f7b6a0', '#f6d08a', '#f3a9b8'],
      ['#c22a2a', '#ff9a4a'],
    ],
    glowPink: [
      ['#f7c08a', '#f2a0c0', '#f9d9a8'],
      ['#7a1f5c', '#f0567a'],
    ],
    glowSky: [
      ['#f7d3c0', '#8fc4e6', '#cfe6c8'],
      ['#1f3aa8', '#7fa8ff'],
    ],
  };
  SZ.styles.glow = {
    name: 'Glow',
    palettes: GLOWS,
    more: ['ultramarine', 'lagoon', 'dusk', 'midnight', 'rosewood', 'conifer', 'harbour'],
    make(d, R, p) {
      const L = lines(d),
        dark = p.isDark,
        tf = R.type.pick(['abril', 'gloock', 'bodoni', 'rozha', 'bodoni', 'dmserif']),
        sf = R.type.pick(['schibstedm', 'josefin']),
        M = 62;
      /* the headline zone is held to one tone so contrast never depends on luck */
      const base = p.bg,
        /* the ground only drifts between neighbours of itself; the drawing gets the strong colours */
        sh = R.art.pick([1, 1, 2, 3]),
        /* the colours furthest from the ground go to the drawing */
        sc = [p.a, p.b, p.c].sort((q, r) => C.contrast(r, base) - C.contrast(q, base)),
        own = !SZ.tones.now && banded[p.name],
        flash = own ? own[0] : [sc[2], sc[1], p.c].map((c) => C.mix(base, c, dark ? 0.6 : 0.45)),
        cols =
          sh === 2
            ? [base, ...flash, base, C.shift(base, dark ? -0.06 : 0.04)]
            : [
                base,
                C.mix(base, p.c, dark ? 0.3 : 0.22),
                base,
                C.mix(base, p.b, dark ? 0.42 : 0.3),
                base,
                C.shift(base, dark ? -0.06 : 0.04),
              ],
        mesh = SZ.mesh(R.art, cols, 150, 200),
        high = R.layout.chance(0.5);
      SZ.note('layout', high ? 'Headline on top' : 'Headline below');
      const text = C.on(base, [p.ink, dark ? '#fffaf0' : '#14110d'], 7),
        gid = SZ.id();
      const mk = (y) =>
          SZ.rag(d.title, {
            font: tf,
            x: M,
            y,
            width: W - 2 * M,
            maxH: 400 * Y,
            maxLines: 4,
            maxSize: 190 * Math.max(1, Y),
            lead: 0.94,
            track: -0.012,
            fill: text,
          }),
        t0 = mk(0),
        th = t0.y2 - t0.y1,
        over = [d.kicker].filter(Boolean);
      const foot = [L.when, L.where, L.fine].filter((q) => q.length),
        cw = (W - 2 * M) / Math.max(2, foot.length);
      const info = (y) =>
          foot.length
            ? SZ.kit.details(d, {
                x: M,
                w: W - 2 * M,
                y,
                bold: sf === 'josefin' ? 'josefin' : 'schibsted',
                font: sf,
                fill: text,
              })
            : { svg: '', y2: y },
        f0 = info(0).y2,
        fy = H - M - f0;
      const sup = (y) =>
          SZ.para(L.support, {
            font: sf,
            size: 33 * Math.sqrt(SZ.near),
            x: M,
            y,
            width: W - 2 * M,
            lead: 1.32,
            fill: text,
          }),
        s0 = L.support.length ? sup(0).y2 + 30 : 0,
        ty = high ? M + (over.length ? 58 : 0) : fy - 70 - th - s0;
      let g = `<g data-flat="1"><image href="${mesh.url}" x="-4" y="-4" width="${W + 8}" height="${H + 8}" preserveAspectRatio="none"/>`;
      /* the bands swell towards the middle; now and then they climb, weave or turn into pipes */
      const play = sh === 2 ? R.art.pick([...Array(9).fill('swell'), 'climb', 'weave', 'pipes']) : '';
      SZ.note(
        'art',
        sh === 2
          ? { swell: 'Bands', climb: 'Climbing bands', weave: 'Woven bands', pipes: 'Pipes' }[play]
          : ['', 'Flower', '', 'Rings'][sh],
      );
      const z1 = high ? ty + th + s0 + 52 : M + (over.length ? 66 : 0),
        z2 = high ? fy - 56 : ty - 52,
        zc = (z1 + z2) / 2,
        zr0 = Math.min(345, (z2 - z1) / 2),
        side = R.layout.r(0.3, 0.7),
        edge = R.layout.free ? R.layout.pick([0.5, 0.04, 0.96]) : 0.5,
        off = edge !== 0.5 && sh !== 2,
        zr = off ? zr0 * 1.2 : zr0,
        sx = off ? W * edge : Math.max(M + zr, Math.min(W - M - zr, W * side));
      if (off) SZ.note('layout', `${high ? 'Headline on top' : 'Headline below'}, drawing off the edge`);
      const lg = (i, c1, c2, rot) =>
        `<linearGradient id="${i}" gradientTransform="rotate(${rot} .5 .5)"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
      const gi = SZ.id();
      let shape = lg(gi, sc[0], sc[1], R.art.i(30, 150));
      if (sh === 1)
        for (let i = 0; i < 7; i++)
          shape += G(
            `translate(${n(sx)} ${n(zc)}) rotate(${n(i * 25.7)})`,
            `<ellipse rx="${n(zr * 0.34)}" ry="${n(zr)}" fill="url(#${gi})" opacity=".5"/>`,
          );
      else if (sh === 2) {
        /* tall folds of light: every band runs from bright to deep, so each edge is crisp, and their tops climb and fall together */
        const k = 7,
          bw = W / k,
          hh = z2 - z1,
          [lo, hi] = own ? own[1] : [C.shift(sc[0], dark ? -0.2 : -0.12, 0, -14), sc[0]];
        /* the bands are solid: they never fade into the ground, so the flashes behind stay behind */
        for (let i = 0; i < k; i++) {
          const q = SZ.id(),
            t = i / (k - 1);
          let a = 0.42 * (1 - Math.sin(Math.PI * (0.12 + 0.76 * t))),
            e = a;
          if (play === 'climb') {
            a = 0.62 * (1 - t);
            e = 0;
          }
          if (play === 'weave') {
            a = i % 2 ? 0.3 : 0;
            e = i % 2 ? 0 : 0.3;
          }
          if (play === 'pipes') {
            a = 0.34 * (0.5 + 0.5 * Math.cos(t * 6.283 * 1.5));
            e = 0.34 - a;
          }
          const x = i * bw,
            y = z1 + a * hh,
            h = hh * (1 - a - e),
            rx = play === 'pipes' ? bw / 2 : 0;
          shape += `<linearGradient id="${q}" x2="1" y2="0"><stop offset="0" stop-color="${lo}"/><stop offset="1" stop-color="${hi}"/></linearGradient><rect x="${n(x)}" y="${n(y)}" width="${n(bw + (rx ? 0 : 0.4))}" height="${n(h)}" rx="${n(rx)}" fill="url(#${q})"/>`;
        }
      } else
        for (let i = 5; i >= 0; i--)
          shape += O(
            sx,
            zc + zr * 0.05 * (5 - i),
            zr * (0.25 + i * 0.15),
            i % 2 ? `url(#${gi})` : C.mix(sc[2], sc[1], i / 6),
          );
      const sid = SZ.id(),
        q1 = high ? 0 : ty - 90,
        q2 = high ? ty + th + s0 + 60 : H;
      const soft = sh === 2 ? 0.62 : 1,
        veil = `<linearGradient id="${sid}" x2="0" y2="1"><stop offset="0" stop-color="${base}" stop-opacity="${high ? 0.94 * soft : 0}"/><stop offset="${high ? 0.72 : 0.24}" stop-color="${base}" stop-opacity="${0.92 * soft}"/><stop offset="1" stop-color="${base}" stop-opacity="${high ? 0 : 0.95 * soft}"/></linearGradient><rect y="${n(q1)}" width="${W}" height="${n(q2 - q1)}" fill="url(#${sid})"/>`;
      const fid = SZ.id(),
        footVeil = high
          ? `<linearGradient id="${fid}" x2="0" y2="1"><stop offset="0" stop-color="${base}" stop-opacity="0"/><stop offset=".45" stop-color="${base}" stop-opacity=".9"/><stop offset="1" stop-color="${base}"/></linearGradient><rect y="${n(fy - 110)}" width="${W}" height="${n(H - fy + 110)}" fill="url(#${fid})"/>`
          : '';
      g +=
        veil +
        footVeil +
        shape +
        `<pattern id="${gid}" width="300" height="300" patternUnits="userSpaceOnUse"><image href="${grainURL()}" width="300" height="300"/></pattern><rect width="${W}" height="${H}" fill="url(#${gid})" style="mix-blend-mode:soft-light" opacity=".62"/></g>`;
      if (over.length)
        g += T(d.kicker, {
          font: sf,
          size: 29,
          x: M,
          y: high ? M + 22 : M + 22,
          fill: high ? text : C.on(mesh.at(0.15, 0.06), [text, '#14110d', '#fffaf0'], 5),
          maxW: W - 2 * M,
        }).svg;
      g += G(`translate(0 ${n(ty - t0.y1)})`, t0.svg);
      if (s0) g += sup(ty + th + 30).svg;
      g += info(fy).svg;
      return sheet(base, `<g style="isolation:isolate">${g}</g>`);
    },
  };
})();
