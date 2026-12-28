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

  SZ.styles.glow = {
    name: 'Glow',
    palettes: [
      'plum',
      'ultramarine',
      'lagoon',
      'clay',
      'tomato',
      'dusk',
      'midnight',
      'pine',
      'rosewood',
      'sky',
    ],
    make(d, R, p) {
      const L = lines(d),
        dark = p.isDark,
        tf = R.type.pick(['abril', 'gloock', 'bodoni', 'rozha', 'bodoni', 'dmserif']),
        sf = R.type.pick(['schibstedm', 'josefin']),
        M = 62;
      /* the headline zone is held to one tone so contrast never depends on luck */
      const base = p.bg,
        cols = [base, ...R.colour.shuffle([p.a, p.c, p.b]), base, C.shift(base, dark ? -0.06 : 0.04)],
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
      const info = (y) => {
          let o = '',
            y2 = y;
          const cz = cellSize(foot, sf, 28 * SZ.near, cw - 26);
          foot.forEach((q, i) => {
            const s = SZ.para(q, {
              font: sf,
              size: cz,
              x: M + i * cw,
              y,
              width: cw - 26,
              lead: 1.34,
              fill: text,
            });
            o += s.svg;
            y2 = Math.max(y2, s.y2);
          });
          return { svg: o, y2 };
        },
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
      const sh = R.art.pick([1, 1, 2, 3]);
      SZ.note('art', ['', 'Flower', 'Bands', 'Rings'][sh]);
      const z1 = high ? ty + th + s0 + 52 : M + (over.length ? 66 : 0),
        z2 = high ? fy - 56 : ty - 52,
        zc = (z1 + z2) / 2,
        zr0 = Math.min(345, (z2 - z1) / 2),
        sc = R.colour.shuffle([p.a, p.b, p.c]),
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
            `<ellipse rx="${n(zr * 0.34)}" ry="${n(zr)}" fill="url(#${gi})" opacity=".42"/>`,
          );
      else if (sh === 2) {
        const k = R.art.i(6, 9),
          bw = (W - 2 * M) / k;
        for (let i = 0; i < k; i++)
          shape += `<rect x="${n(M + i * bw)}" y="${n(z1)}" width="${n(bw + 0.5)}" height="${n(z2 - z1)}" fill="url(#${gi})"/>`;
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
      const veil = `<linearGradient id="${sid}" x2="0" y2="1"><stop offset="0" stop-color="${base}" stop-opacity="${high ? 0.94 : 0}"/><stop offset="${high ? 0.72 : 0.24}" stop-color="${base}" stop-opacity=".92"/><stop offset="1" stop-color="${base}" stop-opacity="${high ? 0 : 0.95}"/></linearGradient><rect y="${n(q1)}" width="${W}" height="${n(q2 - q1)}" fill="url(#${sid})"/>`;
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
