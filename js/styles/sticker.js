/* Sticker: cut-outs standing on a hill, or climbing out from behind a ticket. */
(function () {
  const SZ = window.SZ,
    A = SZ.art,
    n = SZ.n,
    { G } = A;
  const {
    P,
    rr,
    ci,
    WHITE,
    HEAVY,
    F,
    BODY,
    LEAST,
    sets,
    more,
    wide,
    wrap,
    rows,
    even,
    box,
    spread,
    sticker,
    setup,
    fitted,
    badge,
    things,
  } = SZ.stickers;

  SZ.styles.sticker = {
    name: 'Sticker',
    bright: true,
    ground: [0, 2],
    palettes: sets,
    more,
    make(d, R, p) {
      const q = setup(d, R, p),
        {
          W,
          H,
          M,
          tall,
          c,
          ink,
          on,
          facts,
          head,
          line,
          para,
          pills,
          label,
          sheet,
          set: { back, front },
        } = q,
        layout = R.layout.pick(['horizon', 'card', 'horizon', 'card', 'hero']),
        ground = R.layout.pick(['hill', 'wave', 'hills']),
        tf = R.type.pick(layout === 'card' ? [...HEAVY, 'caprasimo'] : HEAVY),
        lean = R.layout.chance(0.5) ? 1 : -1;
      SZ.note(
        'layout',
        { horizon: 'Drawings on a hill', card: 'Words on a ticket', hero: 'One big drawing' }[layout],
        layout === 'horizon' ? layout + ground : layout,
      );
      const at = (x, y, dr) => {
        const t = lean > 0 ? x / W : 1 - x / W;
        return (
          y +
          (ground === 'wave'
            ? dr * 0.62 * Math.sin(t * 7.85 + 0.5)
            : ground === 'hills'
              ? dr *
                (1.25 -
                  2.3 *
                    Math.max(Math.exp(-(((t - 0.2) / 0.3) ** 2)), 0.8 * Math.exp(-(((t - 0.88) / 0.3) ** 2))))
              : dr * (1 - 4 * t * (1 - t)))
        );
      };
      const land = (y, dr) => {
        let e = '';
        for (let x = -20; x <= W + 20; x += 20) e += `${e ? 'L' : 'M'}${x} ${n(at(x, y, dr))}`;
        return (
          P(`${e}V${H + 20}H-20Z`, c.a) +
          P(e, 'none', `stroke="${WHITE}" stroke-width="11" stroke-linejoin="round"`)
        );
      };
      const fine = rows(d.fine, F, 28, W - 2 * M),
        small = (x, anchor) =>
          fine
            .map((s, i) => line(s, F, 28, x, H - 52 - (fine.length - 1 - i) * 38, anchor, on(c.a), W - 2 * M))
            .join('');
      const tallest = (o) => box(o)[3] - box(o)[1];
      const trio = (k, sizes, turns, x1 = 0, x2 = W) =>
        spread(
          back.map((o, i) => [o, k * sizes[i] * even(o, 250, 215), turns[i]]),
          x1,
          x2,
          30,
        );

      if (layout === 'horizon')
        return sheet(
          c.t,
          fitted((f) => {
            let g = '',
              y = 62 * Math.min(1.5, tall);
            if (d.kicker) {
              const t = label(d.kicker, W / 2, y, 31 * Math.max(0.8, f), c.a, -2.5, F);
              g += t.svg;
              y = t.y2 + 28;
            }
            const t = head(tf, W / 2, W - 2 * M, (d.kicker ? 220 : 260) * Math.max(1, tall) * f, 'm', ink);
            g += G(`translate(0 ${n(y - t.y1)})`, t.svg);
            y += t.y2 - t.y1 + 28 * f;
            if (d.support.length) {
              const s = para(d.support, 34 * f, W / 2, y, W - 2 * M, 'm', ink);
              g += s.svg;
              y = s.y2 + 16;
            }
            const s = pills(y + 8, 39 * f, W - 2 * M, true);
            g += s.svg;
            y = s.y2;
            const hill = 250 * tall + Math.max(0, fine.length - 1) * 38,
              span = W / (tall > 1.2 ? 590 : 660),
              slack = Math.max(0, H - hill - y - 292 * span),
              hy = H - hill - slack * 0.5,
              k = Math.min(
                span,
                ...back.map(
                  (o, i) =>
                    (at([0.2, 0.52, 0.82][i] * W, hy, 46) - y - 6) /
                    ([0.96, 1.16, 0.96][i] * even(o, 250, 215) * tallest(o) + 14),
                ),
              );
            return {
              k,
              draw: (k) => {
                const show = k > LEAST;
                let o = g;
                const row = show ? trio(k, [0.96, 1.16, 0.96], [-6, 2, 6]) : [];
                for (const q of row) o += sticker(q.k, c, q.x, at(q.mid, hy, 46) + 26, q.s, q.turn);
                o += land(hy, 46);
                /* clear of the small print at the foot */
                const floor = H - (fine.length ? 98 + (fine.length - 1) * 38 : 24);
                /* two smaller drawings lie on the hill, each in front of a gap in the row behind */
                row.slice(1).forEach((q, i) => {
                  const o2 = front[i],
                    z = k * 0.74 * even(o2, 200, 215),
                    turn = i ? -6 : 6,
                    was = row[i],
                    x = (was.mid + q.mid) / 2,
                    [one] = spread([[o2, z, turn]], x - W, x + W, 0);
                  o += sticker(o2, c, one.x, Math.min(at(x, hy, 46) + 40 + one.h * 0.62, floor), one.s, turn);
                });
                return o + small(W / 2, 'm');
              },
            };
          }),
        );

      if (layout === 'hero')
        return sheet(
          c.t,
          fitted((f) => {
            let g = '',
              y = 66 * Math.min(1.5, tall);
            if (d.kicker) {
              const t = label(d.kicker, M, y, 31 * Math.max(0.8, f), c.b, -2.5, F, 'l');
              g += t.svg;
              y = t.y2 + 28;
            }
            const t = head(tf, M, W - 2 * M, 255 * Math.max(0.9, tall) * f, 'l', ink);
            g += G(`translate(0 ${n(y - t.y1)})`, t.svg);
            y += t.y2 - t.y1 + 22 * f;
            if (d.support.length) {
              const s = para(d.support, 34 * f, M, y, W - 2 * M, 'l', ink);
              g += s.svg;
              y = s.y2;
            }
            const pl = pills(0, 39 * f, W - 2 * M, false),
              foot = fine.length ? 112 + (fine.length - 1) * 38 : 66,
              hy = H - pl.y2 - foot - 96,
              k = Math.min((hy - y - 24) / 268, W / 420),
              big = back[1];
            return {
              k: k * 0.8,
              draw: (room) => {
                const show = room > LEAST;
                let o = g;
                /* the big one in the middle, with a small one on each side, half its size */
                const [l, m, r] = show
                  ? spread(
                      [
                        [back[2], k * 0.62 * even(back[2], 228, 228), -7],
                        [big, k * 1.15 * even(big, 228, 300), 4],
                        [front[0], k * 0.62 * even(front[0], 228, 228), 7],
                      ],
                      0,
                      W,
                      26,
                    )
                  : [];
                if (show) o += sticker(l.k, c, l.x, at(l.mid, hy, 40) + 26, l.s, l.turn);
                o += land(hy, 40);
                if (show)
                  o +=
                    sticker(m.k, c, m.x, hy + 52, m.s, m.turn) +
                    sticker(r.k, c, r.x, at(r.mid, hy, 40) + 44, r.s, r.turn);
                return o + G(`translate(0 ${n(H - pl.y2 - foot)})`, pl.svg) + small(M, 'l');
              },
            };
          }),
        );

      return sheet(
        c.a,
        fitted((f) => {
          const x = 62,
            w = W - 130,
            pad = 48,
            iw = w - 2 * pad,
            L = x + pad;
          let y = 0,
            g = '';
          if (d.kicker) {
            const t = label(d.kicker, L, 0, 31 * Math.max(0.8, f), c.t, -2.5, F, 'l');
            g += t.svg;
            y = t.y2 + 26;
          }
          const t = head(tf, L, iw, 270 * tall * f, 'l', ink);
          g += G(`translate(0 ${n(y - t.y1)})`, t.svg);
          y += t.y2 - t.y1 + 18;
          if (d.support.length) {
            const s = para(d.support, 34 * f, L, y, iw, 'l', ink);
            g += s.svg;
            y = s.y2;
          }
          const more = facts.length + d.fine.length;
          let tear = 0;
          if (more) {
            y += 26;
            tear = y;
            g += P(
              `M${x + 34} ${n(y)}H${x + w - 30}`,
              'none',
              `stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 15"`,
            );
            y += 30;
          }
          const z = 41 * f,
            ic = 50 * f,
            /* where each line of facts ends, so the drawing in the corner can keep clear of it */
            ends = [];
          for (const [k, s] of facts) {
            const ls = wrap(F, s, z, iw - ic - 18);
            ls.forEach((l, i) =>
              ends.push([L + ic + 18 + Math.min(iw - ic - 18, wide(F, l, z)), y + i * z * 1.1 + ic]),
            );
            g +=
              badge(k, L, y, ic, c.c, ink) +
              ls
                .map((l, i) =>
                  line(
                    l,
                    F,
                    z,
                    L + ic + 18,
                    y + ic / 2 + i * z * 1.1 + SZ.capH(F, z) / 2,
                    'l',
                    ink,
                    iw - ic - 18,
                  ),
                )
                .join('');
            y += ic + 13 * f + (ls.length - 1) * z * 1.1;
          }
          if (d.fine.length) {
            y += 8;
            let X = L;
            const s0 = 25,
              most = iw - 175;
            for (const v of d.fine) {
              const ls = wrap(BODY, v, s0, most - 30),
                fw = Math.min(most, Math.max(...ls.map((l) => wide(BODY, l, s0))) + 30),
                fh = 42 + (ls.length - 1) * 28;
              if (X > L && X + fw > L + most) {
                X = L;
                y += 54;
              }
              g +=
                P(rr(X, y, fw, fh, 21), c.t) +
                ls
                  .map((l, i) =>
                    line(l, BODY, s0, X + 15, y + 21 + i * 28 + SZ.capH(BODY, s0) / 2, 'l', on(c.t), fw - 30),
                  )
                  .join('');
              ends.push([X + fw, y + fh]);
              X += fw + 12;
              if (ls.length > 1) {
                y += fh + 12;
                X = L;
              }
            }
            if (X > L) y += 42;
            else y -= 12;
          }
          const ch = y + 92,
            span = W / 640,
            slack = Math.max(0, H - 66 - ch - 300 * span),
            cy = H - 66 - ch - slack * 0.4,
            k = Math.min((cy - 40) / 262, span);
          /* the card is a ticket, notched at a dashed tear line */
          const ty = cy + 46 + tear,
            notch = (dir) => (tear ? `a20 20 0 0 0 0 ${dir * 40}` : ''),
            ticket = (o, col) =>
              P(
                `M${x + 20 + o} ${n(cy + o)}h${w - 40}a20 20 0 0 1 20 20${tear ? `V${n(ty - 20 + o)}${notch(1)}` : ''}V${n(cy + ch - 20 + o)}a20 20 0 0 1 -20 20h${40 - w}a20 20 0 0 1 -20 -20${tear ? `V${n(ty + 20 + o)}${notch(-1)}` : ''}V${n(cy + 20 + o)}a20 20 0 0 1 20 -20Z`,
                col,
              );
          return {
            k,
            draw: (k) => {
              let o = '';
              if (k > LEAST)
                o +=
                  P(
                    ci(W / 2, cy + 20, Math.min(W * 0.4, (cy + 60) * 0.72)),
                    c.t,
                    `stroke="${WHITE}" stroke-width="11"`,
                  ) +
                  trio(k, [1, 1.1, 1], [-8, 2, 8], 20, W - 20)
                    .map((q) => {
                      const [a, , b] = box(q.k),
                        lift = ((b - a) / 2) * q.s * Math.sin((Math.abs(q.turn) * Math.PI) / 180);
                      /* the card hides about a tenth of each, and never so little that a corner shows under it */
                      return sticker(
                        q.k,
                        c,
                        q.x,
                        cy + Math.min(34, Math.max(lift + 10, q.h * 0.1)),
                        q.s,
                        q.turn,
                      );
                    })
                    .join('');
              o += ticket(11, ink) + ticket(0, WHITE) + G(`translate(0 ${n(cy + 46)})`, g);
              if (!more) return o;
              const [tw, th] = things[front[0]],
                most = 0.82 * even(front[0], 165, 190);
              /* it shrinks beside a long line, and stays off when there is no room for it */
              for (let z = most; z > most * 0.62; z *= 0.94) {
                const half = (tw / 2) * z + 16,
                  cx = Math.max(W - 150, W - 40 - half),
                  up = cy + ch - 8 - th * z - 30 - (cy + 46);
                if (ends.every(([e, b]) => b < up || e < cx - half))
                  return o + sticker(front[0], c, cx, cy + ch - 8, z, -7);
              }
              return o;
            },
          };
        }),
      );
    },
  };
})();
