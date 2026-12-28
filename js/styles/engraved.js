/* Engraved: decorative lettering, leafy ornament and a cut-paper landscape. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, S, B, G } = A;
  const { lines, row, starMark, sheet, warm, views } = SZ.kit;
  let W, H, X, Y;
  SZ.onSheet((s) => ({ W, H, X, Y } = s));

  SZ.styles.engraved = {
    name: 'Engraved',
    palettes: ['meadow', 'mint', 'sky', 'rosewood', 'linen', 'mustard', 'lilac', 'brick'],
    make(d, R, p) {
      const L = lines(d),
        type = R.type.pick([
          ['germania', 'federo'],
          ['germania', 'federo'],
          ['germania', 'marcellus'],
          ['germania', 'josefin'],
        ]),
        k = R.layout.i(0, 2);
      const turn = p.isDark && (!SZ.tones.now || SZ.tones.held),
        night = p.isDark && !turn,
        bg = turn ? p.light : p.bg,
        acc = turn
          ? p.bg
          : night
            ? C.on(
                bg,
                [p.a, p.c, p.b, p.light].filter((c) => C.L(c) > C.L(bg)),
                3.4,
              )
            : C.on(bg, [p.a, p.c, p.ink], 2.6),
        inkT = C.on(bg, [turn ? p.dark : p.ink, p.dark], night ? 4.1 : 6);
      let g = '',
        y = 128;
      if (d.kicker) {
        const t = T(d.kicker, {
          font: type[1],
          size: 27,
          x: W / 2,
          y: y,
          anchor: 'm',
          maxW: 560 + X,
          track: 0.03,
        });
        g += P(t.d, inkT);
        y += 30;
      }
      g += G(`translate(${W / 2} ${y + 40})`, A.bough(R.layout.r(330, 420), inkT, acc, k));
      y += 84;
      const side = R.layout.f(),
        flip = side > 0.4 && side < 0.75;
      SZ.note('layout', flip ? 'Picture on top' : 'Picture below');
      const t = SZ.rag(d.title, {
        font: type[0],
        x: W / 2,
        y,
        width: 740 + X,
        maxH: 250 * Y,
        maxLines: 2,
        maxSize: 190 * Math.max(1, Y),
        lead: 0.86,
        anchor: 'm',
        fill: inkT,
      });
      g += t.svg;
      y = t.y2 + 34;
      if (L.support.length) {
        const s = row(L.support, {
          font: type[1],
          size: 39,
          wrap: true,
          x: W / 2,
          y: y + 28,
          anchor: 'm',
          maxW: 700 + X,
          fill: C.on(bg, [acc, inkT], SZ.clear),
          sep: acc,
        });
        g += s.svg;
        y = s.y2 + 26;
      }
      if (L.when.length) {
        const s = row(L.when, {
          font: type[1],
          size: 40,
          x: W / 2,
          y: y + 28,
          anchor: 'm',
          maxW: 700 + X,
          fill: C.on(bg, [acc, inkT], SZ.clear),
          mark: starMark(inkT),
        });
        g += s.svg;
        y = s.y2 + 14;
      }
      if (L.where.length) {
        const s = row(L.where, {
          font: type[1],
          size: 32,
          wrap: true,
          x: W / 2,
          y: y + 27,
          anchor: 'm',
          maxW: 690 + X,
          fill: inkT,
          mark: starMark(acc),
        });
        g += s.svg;
        y = s.y2 + 10;
      }
      if (L.fine.length) {
        const s = row(L.fine, {
          font: type[1],
          size: 26,
          wrap: true,
          x: W / 2,
          y: y + 24,
          anchor: 'm',
          maxW: 660 + X,
          fill: inkT,
          mark: starMark(acc),
        });
        g += s.svg;
        y = s.y2 + 12;
      }
      if (!flip) g += G(`translate(${W / 2} ${y + 26})`, A.divider(190, acc));
      const top = flip ? 28 : Math.max(y + 50, 520 * Math.min(1, Y)),
        sh = flip ? H - 28 - (y - 78) - 48 : H - 28 - top;
      /* on a dark sheet the scene gets a bright sky of its own, and the sheet's colour draws the land */
      const sky = night
          ? C.on(
              bg,
              [p.a, p.c, p.b, p.light].filter((c) => c !== acc),
              2.6,
            )
          : bg,
        line = night ? inkT : C.on(bg, [p.dark], 6);
      const pale = C.L(sky) > 0.93 ? p.b : '#fffdf6',
        deep = night ? bg : C.on(bg, [p.dark], 6),
        mid0 = C.L(acc) < 0.75 ? acc : C.shift(acc, -0.15),
        mid = C.contrast(mid0, deep) < 1.9 ? C.mix(p.a, deep, 0.25) : mid0;
      const kind = R.art.pick(views(A.views.framed));
      SZ.note('art', A.viewName(kind));
      const win = night || flip || kind === 'forest' || kind === 'tropics',
        drop = flip ? 30 : win ? 34 : 0,
        side2 = win ? 58 : 28,
        scene = A.scene(
          kind,
          R.art,
          side2,
          top + drop,
          W - 2 * side2,
          sh - drop - (win && !flip ? 28 : 0),
          {
            sky,
            far: C.mix(mid, sky, 0.35),
            mid,
            dark: deep,
            light: C.contrast(pale, sky) > 1.08 ? pale : C.mix(sky, '#ffffff', 0.7),
            sun: C.on(
              sky,
              warm(
                [p.c, p.a, p.b].filter(
                  (c) => c !== (night ? sky : acc) && C.contrast(c, mid) > 1.25 && (!night || C.L(c) > 0.42),
                ),
              ).concat(night ? p.light : p.b),
              1.3,
            ),
          },
          { sun: true, guest: d.topics.includes('cat') ? 'cat' : null },
        );
      /* an open scene settles into the corners of the frame; one with tall trees, or at the top of the sheet, sits in a window of its own */
      const q = win ? 62 : 46,
        b2 = flip ? 28 + sh : H - q,
        c = [win ? 24 : 27, win ? 13 : 16, 0][k],
        cut = (dx, dy) => (k === 1 ? `h${dx * c}v${dy * c}h${dx * c}v${dy * c}` : `l${dx * c} ${dy * c}`),
        e = k === 1 ? 2 * c : c,
        y1 = flip ? q : top + 6;
      const pane = !win
        ? `M46 46H${W - 46}V${H - 46 - e}${k === 1 ? `h${-c}v${c}h${-c}v${c}` : cut(-1, 1)}H${46 + e}${k === 1 ? `v${-c}h${-c}v${-c}h${-c}` : cut(-1, -1)}Z`
        : (flip
            ? `M${q + e} ${q}H${W - q - e}${k === 1 ? `v${c}h${c}v${c}h${c}` : cut(1, 1)}`
            : `M${q} ${n(y1 + 96)}A${W / 2 - q} 96 0 0 1 ${W - q} ${n(y1 + 96)}`) +
          `V${n(b2 - e)}${k === 1 ? `h${-c}v${c}h${-c}v${c}` : cut(-1, 1)}H${q + e}${k === 1 ? `v${-c}h${-c}v${-c}h${-c}` : cut(-1, -1)}${flip ? `V${q + e}${k === 1 ? `h${c}v${-c}h${c}v${-c}` : cut(1, -1)}` : ''}Z`;
      return sheet(
        bg,
        A.clip(pane, (win ? B(0, 0, W, H, sky) : '') + scene) +
          (win ? S(pane, line, 5, 'stroke-linejoin="round"') : '') +
          A.frame(28, line, k) +
          (flip ? G(`translate(0 ${n(28 + sh - 78 + 6)})`, g) : g),
      );
    },
  };
})();
