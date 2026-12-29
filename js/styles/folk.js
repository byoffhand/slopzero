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
      ...['folkMarigold', 'folkFir', 'folkLinen', 'folkDelft'],
      ...['folkBarn', 'folkRose', 'folkMoss', 'folkPlum'],
    ],
    more: ['tomato', 'ultramarine', 'pine', 'brick', 'oxblood', 'lagoon', 'rosewood', 'mint', 'sky'],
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

      const M = 46,
        /* an odd row goes above the words or below them */
        heavyTop = R.layout.chance(0.5);
      let cols, cell, scale;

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
      const words = (k) => {
        let inner = '',
          yy = 0;
        if (kt) {
          inner += T(d.kicker, {
            font: sf,
            size: 38 * Math.min(k, 1.25),
            x: W / 2,
            y: 30,
            anchor: 'm',
            maxW: W - 2 * M,
            fill: C.on(bg, [acc, m], SZ.clear),
          }).svg;
          yy = 64 * Math.min(k, 1.2);
        }
        inner += G(`translate(0 ${n(yy - t.y1)})`, t.svg);
        yy += t.y2 - t.y1 + 30;
        const put = (parts, sz, col) => {
          if (!parts.length) return;
          /* a long line is broken in two rather than shrunk */
          const room = W - 2 * M - 40,
            wd = (q) => (SZ.outline(sf, q, 0).w * sz) / 100;
          if (parts.some((q) => wd(q) > room)) {
            for (const q of parts) {
              const m = Math.ceil(wd(q) / room),
                ws = q.split(' ');
              if (m < 2 || ws.length < 2) {
                put([q], sz - 0.01, col);
                continue;
              }
              let l = '';
              const out = [];
              for (const v of ws) {
                const t = l ? l + ' ' + v : v;
                if (l && wd(t) > Math.min(room, (wd(q) / m) * 1.15)) {
                  out.push(l);
                  l = v;
                } else l = t;
              }
              out.push(l);
              out.forEach((v) => {
                const e = row([v], {
                  font: sf,
                  size: sz,
                  x: W / 2,
                  y: yy + SZ.capH(sf, sz),
                  anchor: 'm',
                  maxW: room,
                  fill: col,
                  mark: starMark(acc),
                });
                inner += e.svg;
                yy += SZ.capH(sf, sz) + sz * 0.42;
              });
              yy += sz * 0.2;
            }
            return;
          }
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
        put(L.support, 42 * k, m);
        put(L.when, 50 * k, C.on(bg, [acc, m], SZ.clear));
        put(L.where, 45 * k, m);
        put(L.fine, 34 * k, m);
        return { inner, blockH: yy };
      };
      /* three rows at most. The small text grows until it fills what the drawings leave, and a wordy poster keeps two rows */
      const space = (rows, c) => H - 2 * M - (rows * (W - 2 * M)) / c - 62;
      const wordy = [...L.support, ...L.fine].join('').length > 75 || L.support.length + L.fine.length > 3;
      let rows = wordy ? 2 : 3,
        block;
      cols = 5;
      if (words(1).blockH > space(rows, 5)) cols = 7;
      if (words(1).blockH > space(3, 7)) {
        rows = 2;
      }
      if (rows === 2 && words(1).blockH < space(2, 5)) cols = 5;
      let k = 1.5;
      while ((block = words(k)).blockH > space(rows, cols) && k > 0.7) k -= 0.04;
      const { inner, blockH } = block;
      cell = (W - 2 * M) / cols;
      scale = cell / 108;
      const a = heavyTop ? Math.ceil(rows / 2) : Math.floor(rows / 2),
        b = rows - a,
        slack = H - 2 * M - blockH - rows * cell,
        pad = slack / 2;
      SZ.note(
        'layout',
        rows === 2
          ? 'One row above, one below'
          : a > b
            ? 'Two rows above, one below'
            : 'One row above, two below',
        `${a}-${b}`,
      );
      /* every row mirrors round its middle: the subject sits in the centre, a pair of partners steps outward. Neighbours are never the same, across or down. */
      const half = (cols - 1) / 2,
        subj = [...new Set(lead)],
        mates = rest.filter((k) => !subj.includes(k)),
        plan = [];
      for (let r = 0; r < rows; r++) {
        const row = [r % 2 && subj.length < 2 ? mates[(r * 3 + 5) % mates.length] : subj[r % subj.length]];
        for (let k = 1; k <= half; k++) {
          const up = plan[r - 1] ? plan[r - 1][k] : null;
          for (let t = 0; t < mates.length; t++) {
            const q = mates[(r * 3 + k - 1 + t) % mates.length];
            if (q !== up && !row.includes(q)) {
              row.push(q);
              break;
            }
          }
        }
        plan.push(row);
      }
      /* highlights make a pattern: the middle of one row, the two ends of the next */
      const motif = (cx, cy, i) => {
        const r = Math.floor(i / cols),
          k = Math.abs((i % cols) - half),
          name = plan[r][k],
          lit = r % 2 ? k === half : k === 0,
          alt = lit ? acc : m,
          hi = alt === m ? a0 : C.on(alt, [m, bg], 1.8);
        return G(
          `translate(${n(cx)} ${n(cy)}) scale(${n(scale * 100) / 100})${name === 'bird' && i % cols > half ? ' scale(-1 1)' : ''}`,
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
      return sheet(bg, g + A.wear(R.art, bg, 150));
    },
  };
})();
