/* Block: big flat shapes and plain, useful type. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    n = SZ.n,
    { P, O, B, G } = A;
  const { lines, sheet, facts, flow, ends, up, hue } = SZ.kit;
  let W, H;
  SZ.onSheet((s) => ({ W, H } = s));

  const stroke = (d, w, c) => P(d, 'none', `stroke="${c}" stroke-width="${n(w)}"`);
  /* the grid of square cells that wastes least of a box; a grid never leaves the margins */
  const grid = (y, h, sizes) => {
    const x = W * 0.055,
      w = W - 2 * x,
      rows = (k) => Math.floor((h * k) / w + 0.02),
      waste = (k) => h - rows(k) * (w / k),
      cols = sizes.filter((k) => rows(k) >= 2).sort((i, j) => waste(i) - waste(j))[0] || 8,
      cell = w / cols,
      down = Math.max(1, rows(cols));
    return { x, y: y + (h - down * cell) / 2, w, cols, rows: down, cell };
  };
  /* Each drawing fills a box as wide as the sheet and h tall, from y down. a and b are its two fills */
  const draw = {
    /* upright bars with round ends, each a different height */
    bars(y, h, c, R) {
      const gap = W * 0.03,
        w = (W * 0.89 - gap * 3) / 4;
      return R.art
        .shuffle([1, 0.62, 0.8, 0.45])
        .map((k, i) => {
          const b = Math.min(h, Math.max(w, h * k));
          return `<rect x="${n(W * 0.055 + i * (w + gap))}" y="${n(i % 2 ? y : y + h - b)}" width="${n(w)}" height="${n(b)}" rx="${n(Math.min(w, b) / 2)}" fill="${i % 2 ? c.b : c.a}"/>`;
        })
        .join('');
    },
    /* rows of small tiles, each with a long slanted shadow */
    tiles(y, h, c, R) {
      const x = W * 0.055,
        w = W - 2 * x,
        waste = (k) => h - Math.floor((h * k) / w + 0.02) * (w / k),
        cols = [4, 5, 6, 7].filter((k) => (h * k) / w >= 1.98).sort((i, j) => waste(i) - waste(j))[0] || 8,
        cell = w / cols,
        rows = Math.max(1, Math.floor(h / cell + 0.02)),
        top = y + (h - rows * cell) / 2,
        s = cell / 2,
        round = R.art.chance(0.75),
        fills = [...new Set([c.a, c.b, c.d])],
        k = s * 0.5 * (1 - Math.SQRT1_2),
        m = s * 0.5 * (1 + Math.SQRT1_2);
      let g = '';
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const at = (u, v) => `${n(x + i * cell + u)} ${n(top + j * cell + v)}`,
            fill = fills[(i + j * 2 + (j >> 1)) % fills.length];
          g += round
            ? P(
                `M${at(m, k)}L${at(m + s, k + s)}A${n(s / 2)} ${n(s / 2)} 0 0 1 ${at(k + s, m + s)}L${at(k, m)}Z`,
                c.k,
              ) + O(x + i * cell + s / 2, top + j * cell + s / 2, s / 2, fill)
            : P(`M${at(s, 0)}L${at(2 * s, s)}L${at(2 * s, 2 * s)}L${at(s, 2 * s)}L${at(0, s)}Z`, c.k) +
              P(`M${at(0, 0)}L${at(s, 0)}L${at(s, s)}L${at(0, s)}Z`, fill);
        }
      return R.art.chance(0.5) ? g : G(`translate(${W} 0) scale(-1 1)`, g);
    },
    /* discs that swap colours where a slanted field passes under them */
    swap(y, h, c, R) {
      const q = grid(y, h, [4, 5, 6]),
        id = SZ.id(),
        x2 = q.x + q.w,
        y2 = q.y + q.rows * q.cell,
        field = R.art.chance(0.5)
          ? `M${n(q.x)} ${n(y2)}L${n(x2)} ${n(q.y)}V${n(y2)}Z`
          : `M${n(q.x)} ${n(q.y)}L${n(x2)} ${n(y2)}H${n(q.x)}Z`;
      const discs = (fill) => {
        let g = '';
        for (let j = 0; j < q.rows; j++)
          for (let i = 0; i < q.cols; i++)
            g += O(q.x + (i + 0.5) * q.cell, q.y + (j + 0.5) * q.cell, q.cell * 0.47, fill);
        return g;
      };
      return `${discs(c.k)}<clipPath id="${id}"><path d="${field}"/></clipPath><g clip-path="url(#${id})">${B(q.x, q.y, q.w, y2 - q.y, c.a)}${discs(c.bg)}</g>`;
    },
    /* a soft, cloudy field printed as dots that swell and shrink */
    dots(y, h, c, R) {
      const x = W * 0.055,
        w = W - 2 * x,
        cols = 58,
        s = w / cols,
        rows = Math.max(6, Math.floor(h / (s * 0.5))),
        top = y + (h - (rows - 1) * s * 0.5) / 2,
        /* dark and light clouds, spread across the box */
        clouds = [0, 1, 2, 3, 4, 5].map((i) => ({
          x: ((i % 3) + R.art.r(0.1, 0.9)) / 3,
          y: ((i > 2 ? 1 : 0) + R.art.r(0.1, 0.9)) / 2,
          r: R.art.r(0.16, 0.3),
          k: i % 2 ? -0.75 : 1,
        }));
      let d = '';
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const u = (i + (j % 2 ? 0.75 : 0.25)) / cols,
            v = j / rows;
          let k = 0.34;
          for (const q of clouds)
            k +=
              q.k * 0.6 * Math.exp(-((u - q.x) ** 2 + ((v - q.y) * Math.min(1, h / w)) ** 2) / (q.r * q.r));
          const r = s * Math.max(0, Math.min(0.42, 0.42 * Math.sqrt(Math.max(0, k))));
          if (r < s * 0.07) continue;
          const z = r.toFixed(1),
            e = (2 * r).toFixed(1);
          d += `M${(x + u * w - r).toFixed(1)} ${(top + j * s * 0.5).toFixed(1)}a${z} ${z} 0 1 0 ${e} 0a${z} ${z} 0 1 0-${e} 0`;
        }
      return P(d, c.c);
    },
  };
  Object.assign(draw, {
    /* one disc across a hard horizon; colour and ground trade places at the line */
    trade(y, h, c, R) {
      const id = SZ.id(),
        r = Math.min(h * 0.44, W * 0.4),
        cx = R.dot ? W * 0.5 : W * 0.62,
        cy = y + h / 2,
        m = cy + r * 0.1;
      return (
        B(-2, m, W + 4, y + h - m + 2, c.a) +
        O(cx, cy, r, c.k) +
        `<clipPath id="${id}"><path d="M-2 ${n(m)}H${W + 2}V${n(y + h + 2)}H-2Z"/></clipPath><g clip-path="url(#${id})">${O(cx, cy, r, c.bg)}</g>`
      );
    },
    /* flat bars on one slope, each wider than the last */
    march(y, h, c, R) {
      const id = SZ.id(),
        sl = h * 0.42;
      let g = '',
        x = -sl,
        w = 10,
        i = 0;
      while (x < W + sl) {
        g += P(`M${n(x + sl)} ${n(y)}h${n(w)}l${n(-sl)} ${n(h)}h${n(-w)}Z`, i === 6 ? c.a : c.k);
        x += w + 26;
        w *= 1.3;
        i++;
      }
      return `<clipPath id="${id}"><path d="M0 ${n(y)}H${W}V${n(y + h)}H0Z"/></clipPath><g clip-path="url(#${id})">${g}</g>`;
    },
    /* half discs in a strict grid, turned by rule so they read as waves */
    half(y, h, c, R) {
      const q = grid(y, h, [3, 4, 5]),
        s = q.cell;
      let g = '';
      for (let j = 0; j < q.rows; j++)
        for (let i = 0; i < q.cols; i++) {
          const up = (i + j) % 2,
            x = q.x + i * s,
            y1 = q.y + j * s,
            f = (i * 2 + j * 3) % 5 === 0 ? c.a : c.k,
            r = s / 2;
          g += up
            ? P(`M${n(x)} ${n(y1 + r)}a${n(r)} ${n(r)} 0 0 1 ${n(s)} 0v${n(r)}h${n(-s)}Z`, f)
            : P(`M${n(x)} ${n(y1 + r)}a${n(r)} ${n(r)} 0 0 0 ${n(s)} 0Z`, f);
        }
      return g;
    },
    /* thick quarter rings joined corner to corner into one path */
    path(y, h, c, R) {
      const q = grid(y, h, [3, 4]),
        s = q.cell;
      let g = '';
      for (let j = 0; j < q.rows; j++)
        for (let i = 0; i < q.cols; i++) {
          const x = q.x + i * s,
            y1 = q.y + j * s,
            t = [0, 90, 270, 180][(i % 2) + (j % 2) * 2],
            f = (i + j * 2) % 4 === 1 ? c.a : c.k;
          g += P(
            `M0 ${n(s)}V${n(s * 0)}A${n(s)} ${n(s)} 0 0 1 ${n(s)} ${n(s)}H${n(s * 0.45)}A${n(s * 0.45)} ${n(s * 0.45)} 0 0 0 0 ${n(s * 0.55)}Z`,
            f,
            `transform="translate(${n(x)} ${n(y1)}) rotate(${t} ${n(s / 2)} ${n(s / 2)})"`,
          );
        }
      return g;
    },
  });
  const names = {
    trade: 'Disc on a horizon',
    march: 'Marching bars',
    half: 'Half discs',
    path: 'Quarter rings',
    dots: 'Printed dots',
    swap: 'Swapped discs',
    tiles: 'Tiles with shadows',
    bars: 'Rounded bars',
    cut: 'Slanted cut',
  };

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
  const solids = {
    square: 'Squares',
    disc: 'Discs',
    quarter: 'Quarter discs',
    arch: 'Arches',
    mixed: 'Mixed shapes',
  };

  /* flat compositions that take the place of the grid */
  const compose = {
    /* unequal planes held by black bars, with a bar all the way round. Colour stays at the edges */
    planes(x, y, w, h, c) {
      const t = w * 0.026,
        o = t / 2,
        [X, Y, U, V] = [x + o, y + o, w - t, h - t],
        cell = (a, b, k, l, f) => B(X + a * U, Y + b * V, k * U, l * V, f),
        bars = `M0 0H1V1H0ZM.3 0V1M.8 0V.64M0 .4H.3M.3 .64H1M.8 .26H1M0 .82H.3`.replace(
          /([MHV])([\d.]+)(?: ([\d.]+))?/g,
          (m, k, a, b) =>
            k === 'M'
              ? `M${n(X + a * U)} ${n(Y + b * V)}`
              : k === 'H'
                ? `H${n(X + a * U)}`
                : `V${n(Y + a * V)}`,
        );
      return (
        cell(0, 0, 1, 1, c.pale) +
        cell(0, 0, 0.3, 0.4, c.b) +
        cell(0.8, 0, 0.2, 0.26, c.y) +
        cell(0.47, 0.64, 0.53, 0.36, c.r) +
        cell(0.3, 0.64, 0.17, 0.36, c.ink) +
        cell(0, 0.82, 0.3, 0.18, c.y) +
        stroke(bars, t, c.ink)
      );
    },
    /* loose bars, upright and level, that never touch */
    floating(x, y, w, h, c) {
      const N = 10,
        s = w / N,
        rows = Math.max(2, Math.round(h / s)),
        v = h / rows,
        used = new Set(),
        turn = [c.ink, c.r, c.ink, c.y, c.ink, c.b],
        sizes = [
          [3, 1],
          [1, 2],
          [2, 1],
          [1, 3],
          [1, 1],
          [2, 2],
          [4, 1],
          [1, 2],
          [2, 1],
          [1, 1],
        ];
      let k = 0,
        g = '';
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < N; i++) {
          if (used.has(`${i},${j}`)) continue;
          let [a, b] = sizes[(k * 3 + j) % sizes.length];
          const cells = () =>
            Array.from({ length: a * b }, (_, z) => `${i + (z % a)},${j + Math.floor(z / a)}`);
          if (i + a > N || j + b > rows || cells().some((q) => used.has(q))) a = b = 1;
          cells().forEach((q) => used.add(q));
          if (k % 4 !== 3)
            g += B(
              x + i * s + s * 0.13,
              y + j * v + v * 0.13,
              a * s - s * 0.26,
              b * v - v * 0.26,
              turn[k % 6],
            );
          k++;
        }
      return g;
    },
  };

  /* The second kind of layout: capitals as heavy as the shadows, over or under a grid of bright shapes that each cast one long solid shadow. */
  const heavy = (d, R, p) => {
    const L = lines(d),
      bg = p.bg,
      ink = C.on(bg, [p.ink, p.dark, p.light], 5),
      near = SZ.near > 1 ? 1.1 : 1,
      place = R.layout.pick(['over', 'under', 'over']),
      head = R.type.pick(['archivo', 'inter', 'anton', 'rubik', 'gabarito', 'schibsted']),
      bold = { archivo: 'inter', anton: 'schibsted', rubik: 'inter' }[head] || head,
      kind = R.art.pick([
        ...['square', 'square', 'square', 'square', 'square', 'disc', 'disc', 'quarter', 'arch', 'mixed'],
        ...['planes', 'planes', 'floating', 'floating'],
      ]),
      mirror = R.art.chance(0.5),
      lift = R.art.chance(0.25);
    SZ.note('layout', { over: 'Heavy capitals on top', under: 'Heavy capitals below' }[place]);
    SZ.note(
      'art',
      { planes: 'Planes and bars', floating: 'Floating bars' }[kind] || `${solids[kind]} with long shadows`,
      solids[kind] ? [kind, mirror, lift].join() : kind,
    );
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
    if (kind === 'planes' || kind === 'floating') {
      const at = (y, g) => G(`translate(0 ${n(y)})`, g),
        c = { r: p.a, y: p.b, b: p.c, ink, pale: C.L(bg) > 0.9 ? '#ffffff' : C.mix(bg, '#ffffff', 0.6) };
      if (C.contrast(c.y, bg) < 1.12) c.y = c.r;
      if (C.contrast(c.b, bg) < 1.12) c.b = ink;
      return sheet(bg, compose[kind](M, top, width, tall, c) + at(titleY, q.high) + at(H - M - q.h2, q.low));
    }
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
  };

  const HEAVY = ['posterWhite', 'posterCream', 'posterRed', 'posterYellow', 'posterGrey'],
    FLAT = ['onePaper', 'oneBlue', 'oneMustard', 'oneGreen', 'oneNight'];
  SZ.styles.block = {
    name: 'Block',
    palettes: [...HEAVY, ...FLAT],
    make(d, R, p, cast) {
      const strong = (part) => SZ.rng(`${cast.seed(part)}:block:heavy`).chance(0.45),
        /* the colours belong to the kind of layout in use, whichever part was changed */
        big = strong('layout');
      p =
        hue(
          R,
          big ? HEAVY : FLAT,
          big
            ? ['primer', 'taxi', 'crayon', 'lantern', 'kite', 'sorbet', 'damson', 'ribbon']
            : ['chalk', 'harbour', 'coal', 'birch', 'conifer', 'orchard', 'coral', 'record', 'neon'],
        ) || p;
      if (big) return heavy(d, R, p);
      const L = lines(d),
        /* the drawing has to stand off the ground, and its colours off each other */
        pool = [p.a, p.b, p.c, p.ink].filter((c) => C.contrast(p.bg, c) >= 1.3),
        a = pool[0] || p.ink,
        b = pool.find((c) => c !== a && C.contrast(a, c) >= 1.15) || p.ink,
        third = pool.find((c) => c !== a && c !== b && C.contrast(c, p.ink) >= 1.3) || a,
        place = R.layout.pick(['top', 'middle', 'bottom', 'side']),
        lean = R.layout.chance(0.5) ? 1 : -1,
        side = place === 'side',
        picked = R.art.pick([
          ...['dots', 'trade', 'trade', 'march', 'march', 'half', 'half'],
          ...['path', 'swap', 'tiles', 'bars', 'cut'],
        ]),
        kind = side ? 'cut' : picked,
        wide = [
          ['inter', 'interm'],
          ['schibsted', 'schibstedm'],
          ['gabarito', 'gabaritom'],
          ['inter', 'interm'],
        ],
        slim = [
          ['league', 'barlow'],
          ['anton', 'barlow'],
          ['bigshoulders', 'barlow'],
        ],
        [head, text] = R.type.pick(side ? slim : wide),
        bold = side ? text : head;
      R.dot = R.art.chance(0.5);
      SZ.note(
        'layout',
        { top: 'Shape on top', middle: 'Shape between', bottom: 'Shape below', side: 'Colour down one side' }[
          place
        ],
      );
      SZ.note('art', names[kind]);

      const M = W * 0.055,
        near = SZ.near > 1 ? 1.1 : 1,
        full = (W / 900) * (side ? 60 : 50) * near,
        width = side ? W * 0.62 : W - 2 * M,
        tall = side ? H - 2 * M : (H - 2 * M) * (H < W * 1.2 ? 0.74 : 0.68),
        ink = C.on(p.bg, [p.ink, p.light, p.dark], 4.5);
      /* words first: the title and the facts as two pieces, shrunk together only as far as they must */
      const set = (k) => {
        /* the headline gives way first, so the small print stays readable */
        const S = full * (k > 0.6 ? 0.8 + (k - 0.6) * 0.5 : k + 0.2),
          one = (y, l, f) => flow(l, { font: f, size: S, x: M, y, width, fill: ink });
        let y = 0,
          up = '';
        if (d.kicker) {
          const t = one(0, [d.kicker], bold);
          up += t.svg;
          y = t.h + S * 0.62;
        }
        const t = SZ.rag(d.title, {
          font: head,
          x: M,
          y,
          width,
          maxH: (side ? H * 0.46 : H * 0.29) * k,
          maxSize: W * (side ? 0.3 : 0.2) * k,
          maxLines: side ? 6 : 4,
          lead: side ? 0.94 : 0.98,
          fill: ink,
        });
        up += t.svg;
        y = t.y2;
        if (L.support.length) {
          const s = one(y + S * 0.72, L.support, text);
          up += s.svg;
          y += S * 0.72 + s.h;
        }
        const f = facts(L, { x: M, width, size: S, bold, font: text, fill: ink });
        return { up, h1: y, low: f.svg, h2: f.h, gap: f.h ? S * 1.1 : 0 };
      };
      let k = 1,
        q = set(1);
      while (q.h1 + q.h2 + q.gap > tall && k > 0.14) q = set((k -= 0.04));
      const at = (y, g) => G(`translate(0 ${n(y)})`, g),
        words = q.h1 + q.h2 + q.gap,
        air = W * 0.065,
        y0 = place === 'top' || side ? 0 : place === 'middle' ? M + q.h1 + air : M + words + air,
        y1 =
          side || place === 'bottom'
            ? H
            : place === 'top'
              ? H - M - words - air
              : H - M - (q.h2 ? q.h2 + air : 0),
        h = y1 - y0;

      const c = { bg: p.bg, a, b, k: ink, d: third, c: ink };
      let g = '';
      if (kind === 'cut') {
        const s = Math.min(h * 0.3, W * 0.16) * lean,
          x = M + width + W * 0.08,
          t = W * 0.045 * lean,
          shape = side
            ? `M${n(x + t)} -2H${W + 2}V${H + 2}H${n(x - t)}Z`
            : place === 'top'
              ? `M-2 -2H${W + 2}V${n(y1 - Math.max(0, s))}L-2 ${n(y1 + Math.min(0, s))}Z`
              : place === 'bottom'
                ? `M-2 ${n(y0 + Math.max(0, s))}L${W + 2} ${n(y0 - Math.min(0, s))}V${H + 2}H-2Z`
                : `M-2 ${n(y0 + Math.max(0, s))}L${W + 2} ${n(y0 - Math.min(0, s))}V${n(y1 - Math.max(0, s))}L-2 ${n(y1 + Math.min(0, s))}Z`;
        g += P(shape, a);
      } else {
        const flush = kind === 'march' || kind === 'trade' ? 0 : M,
          a0 = y0 + (place === 'top' ? flush : 0),
          a1 = y1 - (place === 'bottom' ? flush : 0);
        g += draw[kind](a0, a1 - a0, c, R);
      }
      g +=
        side || place === 'middle'
          ? at(M, q.up) + at(H - M - q.h2, q.low)
          : place === 'top'
            ? at(H - M - words, q.up) + at(H - M - q.h2, q.low)
            : at(M, q.up) + at(M + q.h1 + q.gap, q.low);
      return sheet(p.bg, g);
    },
  };
})();
