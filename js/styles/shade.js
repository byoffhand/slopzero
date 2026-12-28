/* Shade: a grid of bright shapes, each with one long solid shadow, under a headline as heavy as the shadows. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    n = SZ.n,
    { P, G } = SZ.art;
  const { lines, sheet, flow, ends, up } = SZ.kit;
  let W, H;
  SZ.onSheet((s) => ({ W, H } = s));

  /* shapes as outlines in a unit square; the shadow is worked out from the same points */
  const arc = (x, y, r, a, b, k) =>
    Array.from({ length: k + 1 }, (_, i) => {
      const t = ((a + ((b - a) * i) / k) * Math.PI) / 180;
      return [x + r * Math.cos(t), y + r * Math.sin(t)];
    });
  const shapes = {
    square: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    disc: arc(0.5, 0.5, 0.5, 0, 352, 44),
    quarter: [[0, 0], ...arc(0, 0, 1, 0, 90, 24)],
    arch: [[1, 1], [0, 1], ...arc(0.5, 0.5, 0.5, 180, 360, 28)],
  };
  /* the smallest outline round a set of points: a shape and its far copy, and all the ground between them */
  const hull = (pts) => {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]),
      turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
      half = (l) => {
        const out = [];
        for (const q of l) {
          while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], q) <= 1e-9) out.pop();
          out.push(q);
        }
        return out.slice(0, -1);
      };
    return [...half(p), ...half(p.slice().reverse())];
  };
  const names = {
    square: 'Squares',
    disc: 'Discs',
    quarter: 'Quarter discs',
    arch: 'Arches',
    mixed: 'Mixed shapes',
  };

  SZ.styles.shade = {
    name: 'Shade',
    palettes: [
      'crayon',
      'primer',
      'crayon',
      'primer',
      'lantern',
      'ribbon',
      'kite',
      'sorbet',
      'taxi',
      'damson',
    ],
    make(d, R, p) {
      const L = lines(d),
        bg = p.bg,
        ink = C.on(bg, [p.ink, p.dark, p.light], 5),
        near = SZ.near > 1 ? 1.1 : 1,
        place = R.layout.pick(['over', 'under', 'over']),
        head = R.type.pick(['archivo', 'inter', 'anton', 'rubik', 'gabarito', 'schibsted']),
        bold = { archivo: 'inter', anton: 'schibsted', rubik: 'inter' }[head] || head,
        kind = R.art.pick(['square', 'square', 'square', 'disc', 'quarter', 'arch', 'disc', 'mixed']),
        mirror = R.art.chance(0.5),
        lift = R.art.chance(0.25);
      SZ.note('layout', { over: 'Headline on top', under: 'Headline below' }[place]);
      SZ.note('art', names[kind], [kind, mirror, lift].join());
      /* tiles have to stand off both the ground and the shadow */
      const bright = [...new Set([p.a, p.b, p.c, p.d])].filter(
          (c) => c && C.contrast(c, ink) >= 1.6 && C.contrast(c, bg) >= 1.12,
        ),
        fills = R.colour.shuffle(bright.length ? bright : [C.mix(bg, ink, 0.4)]);

      const M = W * 0.075,
        width = W - 2 * M,
        full = (W / 900) * 50 * near;
      const set = (k) => {
        const S = full * (k > 0.6 ? 0.8 + (k - 0.6) * 0.5 : k + 0.2);
        let y = 0,
          high = '';
        const more = (l) => {
          if (!l.length) return;
          const t = flow(l, { font: bold, size: S, x: M, y, width, fill: ink });
          high += t.svg;
          y += t.h;
        };
        if (d.kicker) {
          more([d.kicker]);
          y += S * 0.6;
        }
        const o = { font: head, x: M, y, width, maxLines: 4, lead: 0.92, fill: ink },
          most = H * 0.29 * k,
          t = SZ.rag(up(d.title), { ...o, maxH: most }),
          /* when there is room, every line fills the width, so a short word comes out largest */
          each = t.items.map((q) =>
            SZ.text(q.cmds.str, { font: head, size: 100, x: M, y: 0, width, fill: ink }),
          ),
          gap = W * 0.022,
          tall = each.reduce((v, q) => v + q.h, 0) + gap * (each.length - 1);
        if (tall <= most) {
          for (const q of each) {
            high += SZ.text(q.cmds.str, { font: head, size: 100, x: M, y: y - q.y1, width, fill: ink }).svg;
            y += q.h + gap;
          }
          y -= gap;
        } else {
          high += t.svg;
          y = t.y2;
        }
        if (L.support.length) {
          y += S * 0.68;
          more(L.support);
        }
        const f = ends(L, { x: M, width, size: S, font: bold, fill: ink });
        return { high, h1: y, low: f.svg, h2: f.h, S };
      };
      /* the grid: the fewest, largest tiles that make two whole rows or more */
      const gap = W * 0.05,
        grid = (h) =>
          [3, 4, 5, 6]
            .map((cols) => {
              const cell = width / cols;
              return { cols, cell, rows: Math.floor(h / cell + 0.01) };
            })
            .filter((q) => q.rows >= 2)
            .map((q) => ({ ...q, waste: h - q.rows * q.cell + q.cols * W * 0.03 }))
            .sort((a, b) => a.waste - b.waste)[0];
      let k = 1,
        q = set(1),
        room = 0;
      const measure = () => (room = H - 2 * M - q.h1 - (q.h2 ? q.h2 + gap : 0) - gap);
      /* the words give a little so that the tiles can be large, and more only if they must */
      const small = () => {
        const g = grid(measure());
        return !g || (g.cols > 4 && k > 0.7);
      };
      while (small() && k > 0.16) q = set((k -= 0.035));
      const best = grid(room) || {
          cols: 8,
          cell: width / 8,
          rows: Math.max(1, Math.floor((room * 8) / width)),
        },
        tall = best.rows * best.cell,
        spare = Math.max(0, room - tall),
        stops = q.h2 ? 2 : 1,
        top = place === 'over' ? M + q.h1 + gap + spare / stops : M,
        titleY = place === 'over' ? M : M + tall + gap + spare / stops;
      const order = ['square', 'disc', 'arch', 'quarter'],
        path = (pts) => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
      let dark = '',
        tiles = '';
      for (let j = 0; j < best.rows; j++)
        for (let i = 0; i < best.cols; i++) {
          /* light falls from one corner; a mirrored grid takes it from another */
          const spot = ([x, y]) => [
              M + (i + (mirror ? 1 - x : x)) * best.cell,
              top + (j + (lift ? 1 - y : y)) * best.cell,
            ],
            shape = shapes[kind === 'mixed' ? order[(i + j) % 4] : kind].map(([x, y]) => [x / 2, y / 2]),
            far = shape.map(([x, y]) => [x + 0.5, y + 0.5]);
          dark += path(hull([...shape, ...far]).map(spot));
          tiles += P(path(shape.map(spot)), fills[(i + j * (fills.length > 3 ? 3 : 2)) % fills.length]);
        }
      const at = (y, g) => G(`translate(0 ${n(y)})`, g);
      return sheet(bg, P(dark, ink) + tiles + at(titleY, q.high) + at(H - M - q.h2, q.low));
    },
  };
})();
