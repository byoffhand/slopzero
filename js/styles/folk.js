/* Folk: a field of cut-paper motifs around the words. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, O, G } = A;
  const { lines, row, starMark, sheet } = SZ.kit;
  let W, H, X, Y;
  SZ.onSheet((s) => ({ W, H, X, Y } = s));

  SZ.styles.folk = {
    name: 'Folk',
    palettes: [
      'tomato',
      'ultramarine',
      'pine',
      'mustard',
      'brick',
      'oxblood',
      'lagoon',
      'rosewood',
      'linen',
      'mint',
      'sky',
    ],
    make(d, R, p) {
      const L = lines(d),
        bg = p.bg,
        m = C.on(bg, [p.ink, p.light], 3.2),
        a0 = C.on(
          m,
          [p.a, p.c, p.b].filter((c) => c !== m),
          1.8,
        ),
        acc = C.on(
          bg,
          [p.a, p.b, p.c].filter((c) => c !== m),
          1.9,
        ),
        tf = R.type.pick(['caprasimo', 'sofia', 'germania', 'rubik', 'caprasimo', 'alfa']),
        sf = R.type.pick(['josefin', 'barlow', 'federo']);
      let g = '';
      const { lead, rest } = A.motifsFor(d.topics, R.art);
      SZ.note(
        'art',
        `${A.plural(lead[0])} and ${A.plural(rest[0]).toLowerCase()}`,
        [...lead, ...rest].slice(0, 6),
      );
      let li = 0,
        ri = 0;
      const next = (i) => (i % 4 === 1 ? lead[li++ % lead.length] : rest[ri++ % rest.length]);
      const M = 46,
        spotName = { middle: 'Words in the middle', top: 'Words on top', bottom: 'Words below' },
        spot = R.layout.free ? R.layout.pick(['middle', 'top', 'bottom', 'middle']) : 'middle',
        cols = Math.round((R.layout.free ? R.layout.pick([4, 5, 6, 7]) : R.layout.pick([5, 6])) * (W / 900)),
        cell = (W - 2 * M) / cols,
        scale = cell / 108;
      SZ.note('layout', spotName[spot], spot + cols);
      const t = SZ.rag(d.title, {
          font: tf,
          x: W / 2,
          y: 0,
          width: W - 2 * M - 30,
          maxH: 270 * Y,
          maxLines: 3,
          maxSize: 175 * Math.max(1, Y),
          lead: 1,
          anchor: 'm',
          fill: m,
        }),
        kt = d.kicker ? 50 : 0;
      let inner = '',
        yy = 0;
      if (kt) {
        inner += T(d.kicker, {
          font: sf,
          size: 38,
          x: W / 2,
          y: 30,
          anchor: 'm',
          maxW: 700 + X,
          fill: C.on(bg, [acc, m], SZ.clear),
        }).svg;
        yy = 64;
      }
      inner += G(`translate(0 ${n(yy - t.y1)})`, t.svg);
      yy += t.y2 - t.y1 + 30;
      const put = (parts, sz, col) => {
        if (!parts.length) return;
        const s = row(parts, {
          font: sf,
          size: sz,
          wrap: true,
          x: W / 2,
          y: yy + SZ.capH(sf, sz),
          anchor: 'm',
          maxW: W - 2 * M - 40,
          fill: col,
          mark: starMark(acc),
        });
        inner += s.svg;
        yy += SZ.capH(sf, sz) + sz * 0.62 + (s.extra || 0);
      };
      put(L.support, 41, m);
      put(L.when, 45, C.on(bg, [acc, m], SZ.clear));
      put(L.where, 38, m);
      put(L.fine, 31, m);
      const blockH = yy;
      const rows = Math.max(
          Y < 1 || R.layout.free ? 2 : 3,
          Math.min(
            Math.floor((H - 2 * M - blockH - 70) / cell),
            Math.round((cols > 6 * (W / 900) ? 8 : 6) * Y),
          ),
        ),
        a = spot === 'top' ? 0 : spot === 'bottom' ? rows : Math.ceil(rows / 2),
        b = rows - a,
        slack = H - 2 * M - blockH - rows * cell,
        pad = slack / 2;
      const motif = (cx, cy, i) => {
        const name = next(i),
          alt = (i * 7 + R.art.i(0, 2)) % 5 === 0 ? acc : m,
          hi = alt === m ? a0 : C.on(alt, [m, bg], 1.8);
        return G(
          `translate(${n(cx)} ${n(cy)}) scale(${n(scale * 100) / 100})${name === 'bird' && R.art.chance(0.5) ? ' scale(-1 1)' : ''}`,
          A.motif[name](alt, hi, bg),
        );
      };
      const grid = (y0, rr, base) => {
        let o = '';
        if (!rr) return o;
        for (let r = 0; r < rr; r++)
          for (let c = 0; c < cols; c++)
            o += motif(M + (c + 0.5) * cell, y0 + (r + 0.5) * cell, base + r * cols + c);
        for (let r = 0; r <= rr; r++)
          for (let c = 1; c < cols; c++) {
            const x = M + c * cell,
              y = y0 + r * cell;
            if ((r === 0 && y0 < M + 5) || (r === rr && y0 > M + 5)) continue;
            o +=
              (c + r) % 2
                ? P(A.star(cell * 0.085, 4, 0.36), acc, `transform="translate(${n(x)} ${n(y)})"`)
                : O(x, y, cell * 0.03, m);
          }
        return o;
      };
      g +=
        grid(M, a, 0) +
        G(`translate(0 ${n(M + a * cell + pad)})`, inner) +
        grid(H - M - b * cell, b, a * cols);
      return sheet(bg, g + A.wear(R.art, bg, 380));
    },
  };
})();
