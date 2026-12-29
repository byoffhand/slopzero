/* Slap: the words are stickers too, stuck on among the drawings. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    n = SZ.n,
    { G } = A;
  const { P, WHITE, F, BODY, LEAST, sets, more, wrap, rows, even, sticker, setup, fitted, ROUND } =
    SZ.stickers;

  SZ.styles.slap = {
    name: 'Slap',
    bright: true,
    ground: [2],
    palettes: sets,
    more,
    make(d, R, p) {
      const {
          W,
          H,
          M,
          tall,
          c,
          ink,
          head,
          pills,
          label,
          keep,
          sheet,
          set: { back, front, marks },
        } = setup(d, R, p),
        tf = R.type.pick(['bowlby', 'gabarito', 'caprasimo', 'schibsted']),
        tilt = R.layout.r(2, 3.8) * (R.layout.chance(0.72) ? -1 : 1),
        high = R.layout.free ? R.layout.pick([0.56, 0.36, 0.72]) : 0.56,
        /* three drawings over the words, and one more under them among simple shapes: six in all, now and then five or four */
        foot = R.layout.pick([3, 3, 2, 3, 3, 3, 1, 3]),
        first = R.layout.chance(0.5),
        bg = c.a;
      SZ.note(
        'layout',
        high < 0.5 ? 'Words near the top' : high > 0.6 ? 'Words near the bottom' : 'Words in the middle',
      );
      const col =
        R.colour
          .shuffle([c.b, ink, c.d])
          .find((q) => q !== bg && C.contrast(q, WHITE) >= 3.6 && C.contrast(q, bg) > 1.15) || ink;
      const edged = (svg, e) => {
        const ds = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(''),
          parts = (ds.match(/M[^M]+/g) || []).map((s) => {
            let x = 1e9,
              X = -1e9,
              y = 1e9,
              Y = -1e9;
            const q = [];
            s.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, a, b) => {
              q.push([+a, +b]);
              x = Math.min(x, +a);
              X = Math.max(X, +a);
              y = Math.min(y, +b);
              Y = Math.max(Y, +b);
            });
            return {
              s,
              x,
              X,
              y,
              Y,
              turn: Math.sign(
                q.reduce((t, [a, b], i) => {
                  const [c, e] = q[(i + 1) % q.length];
                  return t + a * e - c * b;
                }, 0),
              ),
            };
          });
        /* the edge covers the holes in letters, which would otherwise show as specks. A hole runs the other way round; a bar of an F drawn as its own piece doesn't, and needs its edge */
        const solid = parts
            .filter(
              (u) =>
                !parts.some(
                  (v) => v !== u && v.turn !== u.turn && v.x < u.x && v.X > u.X && v.y < u.y && v.Y > u.Y,
                ),
            )
            .map((u) => u.s)
            .join(''),
          pad = (f, w) => P(solid, f, `stroke="${f}" stroke-width="${w}" ${ROUND}`);
        return G('translate(9 11)', pad(ink, e * 2 + 3)) + pad(WHITE, e * 2) + P(ds, col);
      };
      const papers = [c.c, c.t].filter((q) => C.contrast(q, bg) > 1.3);
      if (!papers.length) papers.push(WHITE);
      return sheet(
        bg,
        fitted((f) => {
          const t = head(
              tf,
              W / 2,
              W - 2 * M - 50,
              330 * Math.max(0.85, Math.min(1.3, tall)) * f,
              'm',
              col,
              0.022,
              1.06,
            ),
            edge = Math.max(7, Math.min(13, t.size * 0.105)),
            th = t.y2 - t.y1,
            z = 33 * f,
            sup = d.support.flatMap((s) => wrap(F, s, z, (W - 2 * M - 70) * 1.14)),
            fine = rows(d.fine, BODY, 27, (W - 2 * M - 70) * 1.1),
            pl = pills(0, 39 * f, W - 2 * M, true),
            step = z * 1.74 + 11;
          const kh = d.kicker ? 70 : 0,
            block = kh + th + 34 + (sup.length ? sup.length * step + 12 : 0) + pl.y2 + 12 + fine.length * 58,
            free = H - block,
            up = Math.min(free * high, (262 * W) / 620 + 70),
            k = Math.min((up - 4) / 285, W / 640),
            low = Math.min((free - up + 34) / 215, W / (tall > 1.2 ? 560 : 640));
          return {
            k: Math.min(k, low),
            draw: (kk) => {
              let g = '',
                y = up;
              if (kk > LEAST) {
                back.forEach((o, i) => {
                  const s = k * [0.98, 1.06, 1][i] * even(o, 250, 225);
                  g += sticker(
                    o,
                    c,
                    keep(o, [0.18, 0.51, 0.83][i] * W, s),
                    up + (i === 1 ? -6 : 14),
                    s,
                    [-10, 4, 8][i],
                  );
                });
                const under = [
                  [front[0], first ? 0.2 : 0.82, 1, first ? 8 : -9],
                  [marks[0], first ? 0.82 : 0.2, 0.96, first ? -9 : 8],
                  [marks[1], first ? 0.53 : 0.49, 0.8, -6],
                ].slice(0, foot);
                /* one on its own stands in the middle */
                if (foot === 1) under[0] = [front[0], 0.5, 0.8, first ? 6 : -6];
                for (const [o, x, m, turn] of under) {
                  const s = low * m * even(o, 200, 215);
                  g += sticker(o, c, keep(o, x * W, s), H + (m === 0.8 && foot > 1 ? 36 : 4), s, turn);
                }
              } else y = Math.max(40, free / 2);
              if (d.kicker) {
                g += label(d.kicker, W / 2, y - 6, 32, C.contrast(c.t, bg) > 1.3 ? c.t : WHITE, tilt, F).svg;
                y += kh;
              }
              g += G(
                `rotate(${n(tilt)} ${W / 2} ${n(y + th / 2)}) translate(0 ${n(y - t.y1)})`,
                edged(t.svg, edge),
              );
              y += th + 34;
              sup.forEach((s, i) => {
                g += label(s, W / 2, y, z, papers[i % papers.length], i % 2 ? -1 : 1.5, F).svg;
                y += step;
              });
              if (sup.length) y += 12;
              g += G(`translate(0 ${n(y)})`, pl.svg);
              y += pl.y2 + 12;
              for (const s of fine) {
                g += label(s, W / 2, y, 27, WHITE, 0, BODY).svg;
                y += 58;
              }
              return g;
            },
          };
        }),
      );
    },
  };
})();
