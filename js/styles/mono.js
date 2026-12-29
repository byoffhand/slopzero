/* Mono: one ink on one paper. A heavy headline, a picture printed as swelling dots or lines, and labels stuck across it. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    n = SZ.n,
    A = SZ.art,
    { P, B, G } = A;
  const { lines, sheet, flow, ends, up } = SZ.kit;
  let W, H;
  SZ.onSheet((s) => ({ W, H } = s));

  /* Each picture gives the darkness, 0 to 1, at a point of a box. Both ways count in box widths, so nothing stretches */
  const views = {
    clouds(R, tall) {
      const spots = [0, 1, 2, 3, 4, 5, 6].map((i) => ({
        x: ((i % 3) + R.art.r(0, 1)) / 3,
        y: ((Math.floor(i / 3) + R.art.r(0, 1)) / 3) * tall,
        r: R.art.r(0.17, 0.3),
        k: i % 2 ? -0.5 : 0.8,
      }));
      return (u, v) =>
        spots.reduce((t, q) => t + q.k * Math.exp(-((u - q.x) ** 2 + (v - q.y) ** 2) / (q.r * q.r)), 0.32);
    },
    ball(R, tall) {
      const r = Math.min(0.46, tall * 0.44),
        x = R.art.pick([0.5, 0.36, 0.64]),
        y = tall / 2,
        side = x > 0.5 ? 1 : -1;
      return (u, v) => {
        const a = (u - x) / r,
          b = (v - y) / r,
          q = a * a + b * b;
        if (q > 1) return 0.1 + 0.12 * (v / tall);
        const lit = -0.5 * a * side - 0.6 * b + 0.62 * Math.sqrt(1 - q);
        return 0.95 - Math.max(0, lit) * 0.95;
      };
    },
    ripples(R, tall) {
      const x = R.art.r(0.2, 0.8),
        y = R.art.r(0.2, 0.8) * tall,
        rate = R.art.r(17, 24);
      return (u, v) => {
        const q = Math.hypot(u - x, v - y);
        return 0.47 + 0.45 * Math.cos(q * rate) * (1 - Math.min(0.55, q * 0.5));
      };
    },
    folds(R) {
      const lean = R.art.r(0.3, 0.8) * (R.art.chance(0.5) ? 1 : -1),
        at = R.art.r(0, 6),
        rate = R.art.r(8, 12);
      return (u, v) => {
        const q = (u + v * lean + 0.09 * Math.sin(v * 7 + at)) * rate + at;
        return 0.48 + 0.42 * Math.sin(q + 0.7 * Math.sin(q));
      };
    },
  };
  const f1 = (v) => v.toFixed(1);
  /* the two ways to print a picture in one ink */
  const screens = {
    dots(at, b, ink) {
      const cols = Math.round(50 * (b.w / 800)),
        s = b.w / cols,
        rows = Math.floor(b.h / (s / 2));
      let d = '';
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const x = (i + (j % 2 ? 0.75 : 0.25)) * s,
            y = (j + 0.5) * (b.h / rows),
            k = Math.max(0, Math.min(1, at(x / b.w, y / b.w))),
            r = s * 0.56 * Math.sqrt(k);
          if (r < s * 0.07) continue;
          d += `M${f1(b.x + x - r)} ${f1(b.y + y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0-${f1(2 * r)} 0`;
        }
      return P(d, ink);
    },
    lines(at, b, ink) {
      const rows = Math.round(b.h / 15),
        s = b.h / rows,
        steps = 90;
      let d = '';
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) * s,
          over = [],
          under = [];
        for (let i = 0; i <= steps; i++) {
          const x = (b.w * i) / steps,
            k = Math.max(0.06, Math.min(0.92, at(x / b.w, y / b.w))) * s * 0.5;
          over.push(`${f1(b.x + x)} ${f1(b.y + y - k)}`);
          under.unshift(`${f1(b.x + x)} ${f1(b.y + y + k)}`);
        }
        d += `M${over.join('L')}L${under.join('L')}Z`;
      }
      return P(d, ink);
    },
  };
  /* flecks where the ink didn't take: a few patches and some strays, all much smaller than a letter's stroke */
  const wear = (R, t) => {
    const spots = Array.from({ length: 3 }, () => [R.art.r(t.x1, t.x2), R.art.r(t.y1, t.y2)]),
      most = t.size * 0.026;
    let d = '';
    for (let i = 0; i < 46; i++) {
      const near = i % 4 && spots[i % 3],
        x = near ? near[0] + R.art.r(-1, 1) * R.art.f() * t.size * 0.42 : R.art.r(t.x1, t.x2),
        y = near ? near[1] + R.art.r(-1, 1) * R.art.f() * t.size * 0.3 : R.art.r(t.y1, t.y2),
        r = most * (0.18 + 0.82 * R.art.f() ** 3),
        turn = R.art.r(0, 6);
      d +=
        [0, 1, 2, 3, 4, 5]
          .map((k) => {
            const q = r * R.art.r(0.55, 1.25),
              a = turn + (k * Math.PI) / 3;
            return `${k ? 'L' : 'M'}${f1(x + Math.cos(a) * q * 1.25)} ${f1(y + Math.sin(a) * q)}`;
          })
          .join('') + 'Z';
    }
    return d;
  };
  /* a rough speck, flat enough to pass for dirt */
  const speck = (R, x, y, r) => {
    const turn = R.r(0, 6);
    return (
      [0, 1, 2, 3, 4]
        .map((k) => {
          const a = turn + (k * Math.PI) / 2.5,
            q = r * R.r(0.5, 1.4);
          return `${k ? 'L' : 'M'}${(x + Math.cos(a) * q * 1.3).toFixed(2)} ${(y + Math.sin(a) * q).toFixed(2)}`;
        })
        .join('') + 'Z'
    );
  };
  /* one spot in the headline where the ink ran thin: a loose cluster of very fine specks */
  const dry = (R, t) => {
    const it = R.pick(t.items),
      x = R.r(it.x1 + it.w * 0.15, it.x2 - it.w * 0.15),
      y = R.r(it.y1 + it.h * 0.3, it.y2 - it.h * 0.3);
    let d = '';
    for (let j = 0; j < 4; j++) {
      const cx = x + R.r(-0.34, 0.34) * t.size,
        cy = y + R.r(-0.16, 0.16) * t.size,
        wide = R.r(0.06, 0.15) * t.size;
      for (let i = 0; i < 46; i++) {
        const a = R.r(0, 6.283),
          far = R.f();
        d += speck(
          R,
          cx + Math.cos(a) * far * wide * 1.6,
          cy + Math.sin(a) * far * wide,
          t.size * (0.002 + 0.007 * R.f() ** 3) * (1.2 - far * 0.6),
        );
      }
    }
    return d;
  };
  /* dust on the copier glass: specks around the margins, and often one hairline down a side */
  const dust = (R, ink) => {
    const mm = W / 216,
      rim = W * 0.055;
    let d = '';
    for (let i = 0; i < 24; i++) {
      const off = R.r(0, rim),
        far = R.chance(0.5),
        r = mm * (0.12 + 0.38 * R.f() ** 3);
      d += i % 2 ? speck(R, far ? W - off : off, R.r(0, H), r) : speck(R, R.r(0, W), far ? H - off : off, r);
    }
    if (R.chance(0.65)) {
      const x = R.chance(0.5) ? W * 0.026 : W * 0.974;
      let y = H * R.r(0.08, 0.3);
      for (const long of [0.17, 0.05, 0.02, 0.11]) {
        const l = H * long * R.r(0.6, 1.2);
        d += `M${f1(x)} ${f1(y)}l${(mm * 0.13).toFixed(2)} ${f1(l / 2)}l-${(mm * 0.06).toFixed(2)} ${f1(l / 2)}Z`;
        y += l + H * R.r(0.01, 0.08);
      }
    }
    return P(d, ink);
  };

  /* three or more chosen colours: the two plainest that read against each other are the paper and the ink, and the strongest of the rest is the splash */
  const press = (mine) => {
    if (!mine || mine.length < 3) return null;
    const hue = (c) => Math.hypot(...C.lab(c).slice(1)),
      pairs = mine
        .flatMap((bg) => mine.map((ink) => ({ bg, ink, v: hue(bg) + hue(ink) })))
        .filter((q) => C.contrast(q.bg, q.ink) >= 5)
        .sort((a, b) => (Math.abs(a.v - b.v) < 1e-6 ? 0 : a.v - b.v));
    for (const { bg, ink } of pairs) {
      const splash = mine
        .filter((c) => c !== bg && c !== ink && C.contrast(c, bg) > 1.3 && C.contrast(c, ink) > 1.2)
        .sort((a, b) => hue(b) - hue(a))[0];
      if (splash) return { bg, ink, splash };
    }
    return null;
  };

  SZ.styles.mono = {
    name: 'Mono',
    palettes: ['inkPaper', 'inkPaper', 'inkSnow', 'inkAsh', 'inkNight'],
    more: ['inkCobalt', 'inkBrick', 'inkMoss'],
    make(d, R, p, cast) {
      const L = lines(d),
        own = press(SZ.tones.now),
        bg = own ? own.bg : p.bg,
        ink = own ? own.ink : C.on(bg, [p.ink, p.dark, p.light], 5),
        near = SZ.near > 1 ? 1.1 : 1,
        layout = R.layout.pick(['corners', 'rules', 'corners', 'wide']),
        mid = layout !== 'rules',
        first = layout === 'wide' && R.layout.chance(0.5),
        head = R.type.pick(['inter', 'archivo', 'gabarito', 'schibsted', 'anton', 'rubik']),
        bold = { archivo: 'schibsted', anton: 'inter', rubik: 'inter' }[head] || head,
        view = R.art.pick(['clouds', 'clouds', 'ball', 'ripples', 'folds']),
        screen = R.art.pick(['dots', 'dots', 'dots', 'lines']),
        worn = R.art.chance(0.6) && !SZ.solemn;
      SZ.note(
        'layout',
        { corners: 'Corner marks', rules: 'Heavy rules', wide: 'Edge to edge' }[layout],
        layout + first,
      );
      SZ.note(
        'art',
        `${{ clouds: 'Clouds', ball: 'Ball', ripples: 'Ripples', folds: 'Folds' }[view]} in ${screen}${worn ? ', worn' : ''}`,
      );

      const edge = W * 0.05,
        bar = W * 0.012,
        M = layout === 'corners' ? W * 0.085 : W * 0.06,
        width = W - 2 * M,
        x = mid ? W / 2 : M,
        anchor = mid ? 'm' : 'l',
        top = layout === 'corners' ? W * 0.1 : W * 0.06,
        full = (W / 900) * 46 * near;
      /* what goes on the labels: who else is on, or the small print when nobody is */
      const said = L.support.length ? L.support : L.fine.slice(0, 2),
        rest = L.support.length ? L.fine : L.fine.slice(2);
      const set = (k) => {
        const S = full * (k > 0.6 ? 0.8 + (k - 0.6) * 0.5 : k + 0.2);
        let y = 0,
          high = '';
        if (d.kicker) {
          const t = flow([up(d.kicker)], {
            font: bold,
            size: S * 0.9,
            x,
            y,
            anchor,
            width: layout === 'corners' ? width - W * 0.12 : width,
            fill: ink,
          });
          high += t.svg;
          y = t.h + S * 0.75;
        }
        const t = SZ.rag(up(d.title), {
          font: head,
          x,
          y,
          anchor,
          width,
          maxH: H * 0.34 * k,
          maxLines: 5,
          lead: 0.94,
          fill: ink,
        });
        high += t.svg;
        const f = ends(
          { when: L.when.map(up), where: L.where.map(up), fine: rest.map(up) },
          { x: M, width, size: S, font: bold, fill: ink, anchor },
        );
        return { t, high, h1: t.y2, low: f.svg, h2: f.h, S };
      };
      const gap = W * 0.05,
        need = H * (H < W * 1.2 ? 0.24 : 0.3),
        room = H - 2 * top - 2 * gap;
      let k = 1,
        q = set(1);
      while (q.h1 + q.h2 + need > room && k > 0.16) q = set((k -= 0.035));
      const at = (y, g) => G(`translate(0 ${n(y)})`, g),
        box = {
          x: layout === 'wide' ? 0 : M,
          w: layout === 'wide' ? W : width,
          y: first ? 0 : top + q.h1 + gap,
        };
      box.h = H - top - (q.h2 ? q.h2 + gap : 0) - box.y - (first ? q.h1 + gap : 0);
      const titleY = first ? box.y + box.h + gap : top;
      /* one ink, unless colours were shuffled or chosen: then the picture may take a second, on a plate that sits a little out of line */
      const spare = own
          ? own.splash
          : SZ.tones.now
            ? SZ.tones.now.find((c) => C.contrast(c, bg) > 1.6 && C.contrast(c, ink) > 1.6)
            : null,
        splash =
          spare ||
          (R.colour.free && !SZ.tones.now && R.colour.chance(0.6)
            ? C.on(bg, [R.colour.pick(['#e8432e', '#f0a81c', '#ff5fa2', '#2f9e74', '#2f7fd6'])], 1.5)
            : null);
      const dark = views[view](R, box.h / box.w),
        /* the splash has a plate of its own: the picture, less the labels */
        gaps = [];
      let g = '';

      /* the labels: each line on a strip of ink, a little crooked, sharing one size */
      if (said.length) {
        const pad = 0.34,
          fit = (s) => {
            const rows = said.map((v) =>
                flow([up(v)], { font: bold, size: s, x: 0, y: 0, width: box.w * 0.86 - 2 * pad * s }),
              ),
              h = rows.reduce((t, r) => t + r.items.length * s * 1.42, 0) + (rows.length - 1) * s * 0.55;
            return { rows, h, s };
          };
        const seen = SZ.spelled.length;
        let s = (W / 900) * 66 * near,
          l = fit(s);
        while (l.rows.some((r) => r.items.length > 2) && s > full * 0.86) l = fit((s *= 0.95));
        while (l.h > box.h * 0.88 && s > full * 0.3) l = fit((s *= 0.95));
        SZ.spelled.length = seen;
        s = l.s;
        const cap = SZ.capH(bold, s);
        let y = box.y + (box.h - l.h) / 2;
        l.rows.forEach((r, i) => {
          const h = r.items.length * s * 1.42,
            turn = SZ.solemn
              ? 0
              : R.art.r(1.2, 3.4) * (i % 2 ? 1 : -1) * (l.rows.length === 3 && i === 1 ? 0.1 : 1),
            slide = mid ? R.art.r(-0.03, 0.03) * W : 0;
          let one = '',
            gap = '';
          r.items.forEach((t, j) => {
            const w = t.w + 2 * pad * s,
              x0 = mid ? W / 2 - w / 2 + slide : box.x + W * 0.05,
              y0 = y + j * s * 1.42;
            const strip = (c) => B(x0, y0, w, s * 1.42 + (j < r.items.length - 1 ? 0.6 : 0), c);
            one += strip(ink);
            gap += strip(bg);
            one += SZ.text(t.cmds.str, {
              font: bold,
              size: s,
              x: x0 + pad * s,
              y: y0 + (s * 1.42 + cap) / 2,
              fill: bg,
            }).svg;
          });
          const tilt = `rotate(${n(turn)} ${n(mid ? W / 2 : box.x + W * 0.3)} ${n(y + h / 2)})`;
          g += G(tilt, one);
          gaps.push(G(tilt, gap));
          y += h + s * 0.55;
        });
      }
      const mm = W / 216,
        off = [0.5 * mm, 0.36 * mm].map(n),
        grit = cast.stream('art', 'grit'),
        bare = worn ? wear(R, q.t) + dry(grit, q.t) : '';
      if (splash) {
        /* the darkest parts of the picture print in the ink, so there is something for the splash to miss */
        const deep = (u, v) => (dark(u, v) - 0.68) * 2.4,
          plate = screens[screen](dark, box, splash) + gaps.join('');
        g =
          /* the headline shows only the faintest edge of it */
          G(`translate(${off.join(' ')})`, at(titleY, q.t.svg.split(ink).join(splash))) +
          G(`translate(${n(0.75 * mm)} ${n(0.55 * mm)}) rotate(0.12 ${n(W / 2)} ${n(H / 2)})`, plate) +
          screens[screen](deep, box, ink) +
          g;
      } else g = screens[screen](dark, box, ink) + g;
      g += at(titleY, q.high) + at(H - top - q.h2, q.low);
      if (bare) {
        /* where the ink is missing the paper shows, or the splash where that was printed underneath */
        const under = splash
          ? G(
              `translate(${off.join(' ')})`,
              A.clip(
                q.t.items.map((t) => t.d).join(''),
                G(`translate(-${off[0]} -${off[1]})`, P(bare, splash)),
              ),
            )
          : '';
        g += at(titleY, P(bare, bg) + under) + dust(grit, ink);
      }
      if (layout === 'corners') {
        const e = edge * 0.72,
          a = W * 0.085;
        for (const [sx, sy] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ]) {
          const X = (v) => (sx ? W - e - v : e + v),
            Y = (v) => (sy ? H - e - v : e + v);
          g += P(`M${n(X(0))} ${n(Y(0))}H${n(X(a))}V${n(Y(bar))}H${n(X(bar))}V${n(Y(a))}H${n(X(0))}Z`, ink);
        }
      } else if (layout === 'rules')
        g += B(M, top * 0.42, width, bar, ink) + B(M, H - top * 0.42 - bar, width, bar, ink);
      return sheet(bg, g);
    },
  };
})();
