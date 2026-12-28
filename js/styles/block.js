/* Block: one big shape or a cut of colour, flat or filled with a grainy gradient, and plain type at a useful size. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    n = SZ.n,
    { P, O, B, G } = A;
  const { lines, sheet, facts, flow } = SZ.kit;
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
    /* a thick loop with a bar that leaves the sheet */
    loop(y, h, c, R) {
      const r = Math.min(h / 2, W * 0.42),
        w = r * 0.62,
        cx = r + W * 0.055,
        cy = y + h / 2,
        i = r - w,
        ex = Math.sqrt(r * r - i * i);
      return (
        P(
          `M${n(cx + ex)} ${n(cy + i)}H${W + 4}V${n(cy + r)}H${n(cx)}A${n(r)} ${n(r)} 0 1 1 ${n(cx + ex)} ${n(cy + i)}ZM${n(cx + i)} ${n(cy)}A${n(i)} ${n(i)} 0 1 0 ${n(cx - i)} ${n(cy)}A${n(i)} ${n(i)} 0 1 0 ${n(cx + i)} ${n(cy)}Z`,
          c.a,
        ) + (R.dot && W - cx - r > r * 0.5 ? O(W - W * 0.055 - r * 0.3, cy - r * 0.55, r * 0.3, c.b) : '')
      );
    },
    /* a disc cut in two, the halves slipped along the cut */
    halves(y, h, c) {
      const r = Math.min(h / 2.7, W * 0.42),
        cx = W * 0.5,
        s = h / 2 - r;
      return (
        P(`M${n(cx)} ${n(y)}A${n(r)} ${n(r)} 0 0 0 ${n(cx)} ${n(y + 2 * r)}Z`, c.a) +
        P(`M${n(cx)} ${n(y + 2 * s)}A${n(r)} ${n(r)} 0 0 1 ${n(cx)} ${n(y + 2 * s + 2 * r)}Z`, c.b)
      );
    },
    /* a long soft oval and a small sun */
    oval(y, h, c) {
      const r = h * 0.3,
        a = (u) => n(W * u),
        b = (v) => n(y + r * v);
      return (
        P(
          `M${a(0.06)} ${b(1)}C${a(0.06)} ${b(0.2)} ${a(0.3)} ${b(0)} ${a(0.6)} ${b(0.04)}C${a(0.86)} ${b(0.08)} ${a(0.95)} ${b(0.5)} ${a(0.94)} ${b(1.05)}C${a(0.93)} ${b(1.7)} ${a(0.75)} ${b(2)} ${a(0.46)} ${b(1.98)}C${a(0.2)} ${b(1.96)} ${a(0.06)} ${b(1.75)} ${a(0.06)} ${b(1)}Z`,
          c.a,
        ) + O(W * 0.94 - h * 0.17, y + h - h * 0.17, h * 0.17, c.b)
      );
    },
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
    /* a ribbon that doubles back */
    bend(y, h, c) {
      const t = h * 0.33,
        r = (h - t) / 2,
        x2 = Math.min(W * 0.64, W * 0.945 - h / 2),
        x1 = W * 0.055 + t * 1.12;
      return (
        stroke(
          `M-5 ${n(y + t / 2)}H${n(x2)}A${n(r)} ${n(r)} 0 0 1 ${n(x2)} ${n(y + h - t / 2)}H${n(x1)}`,
          t,
          c.a,
        ) + O(W * 0.055 + t / 2, y + h - t / 2, t / 2, c.b)
      );
    },
    /* squares that step off the corner and mix where they cross */
    steps(y, h, c, R) {
      const flip = R.art.chance(0.5),
        s = Math.min(h * 0.62, W * 0.62),
        dx = Math.min((W - s * 0.8) / 2, s * 0.68),
        dy = (h - s * 0.8) / 2;
      return [1, 0.9, 0.8]
        .map((k, i) => {
          const q = s * k,
            x = i * dx;
          return `<rect x="${n(flip ? W - x - q : x)}" y="${n(y + i * dy)}" width="${n(q)}" height="${n(q)}" fill="${[c.a, c.b, c.a][i]}"${i ? ' opacity=".86"' : ''}/>`;
        })
        .join('');
    },
    /* one disc that melts into the sheet */
    orb(y, h, c, R) {
      const r = Math.min(h / 2, W * 0.445);
      return O(R.dot ? W * 0.5 : W * 0.055 + r, y + h / 2, r, c.melt);
    },
    /* a disc at rest in a bowl, with upright stripes that stop short of it */
    bowl(y, h, c) {
      const x = W * 0.055,
        w = W - 2 * x,
        r = Math.min(w * 0.31, h * 0.35),
        q = r + w * 0.045,
        base = y + Math.max(h * 0.5, q),
        count = 13,
        t = w / (count * 2 - 1);
      let s = '';
      for (let i = 0; i < count; i++) {
        const x1 = x + i * 2 * t,
          end = (u) => n(base - (Math.abs(u - W / 2) < q ? Math.sqrt(q * q - (u - W / 2) ** 2) : 0)),
          mid = [0, 0.25, 0.5, 0.75, 1]
            .map((v) => `L${n(x1 + t * (1 - v))} ${end(x1 + t * (1 - v))}`)
            .join('');
        s += P(`M${n(x1)} ${n(y)}H${n(x1 + t)}${mid}Z`, c.k);
      }
      return (
        s +
        P(
          `M${n(x)} ${n(base)}H${n(W / 2 - q)}A${n(q)} ${n(q)} 0 0 0 ${n(W / 2 + q)} ${n(base)}H${n(x + w)}V${n(y + h)}H${n(x)}Z`,
          c.a,
        ) +
        O(W / 2, base, r, c.b)
      );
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
        round = R.art.chance(0.4),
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
    /* a disc half in a field of colour, half behind level bars */
    level(y, h, c, R) {
      const x = W * 0.055,
        w = W - 2 * x,
        r = Math.min(h * 0.45, w * 0.35),
        cx = [W / 2, x + w * 0.08 + r, x + w * 0.92 - r][R.art.i(0, 2)],
        half = h * 0.5,
        count = 7,
        t = (h - half) / (count * 1.75);
      let g = B(x, y, w, half, c.a) + O(cx, y + half, r, c.b);
      for (let i = 0; i < count; i++) g += B(x, y + half + t * 0.75 + i * t * 1.75, w, t, c.k);
      return g;
    },
    /* tall folded points, one side lit and one in shade, and a full disc */
    peaks(y, h, c, R) {
      const count = 5,
        step = W / (count - 0.6),
        tall = R.art.shuffle([1, 0.74, 0.55, 0.84, 0.46]),
        /* the light side is one colour all through; the shaded side changes */
        shades = R.art.shuffle([c.a, c.b, c.a, c.b, c.a]),
        r = Math.min(h * 0.11, W * 0.075);
      let g = '';
      const low = tall.indexOf(0.46);
      g += O(Math.max(r + W * 0.055, Math.min(W * 0.945 - r, step * (low + 0.2))), y + r, r, c.b);
      tall
        .map((k, i) => ({ k, i }))
        .sort((p, q) => q.k - p.k)
        .forEach(({ k, i }) => {
          const x = step * (i + 0.2),
            tip = step * 0.07,
            top = y + h * (1 - k),
            foot = step * (0.42 + 0.34 * k),
            fold = x + step * (i % 2 ? 0.2 : -0.2);
          g +=
            P(`M${n(x - tip)} ${n(top)}H${n(x + tip)}L${n(x + foot)} ${n(y + h)}H${n(x - foot)}Z`, c.k) +
            P(
              i % 2
                ? `M${n(x)} ${n(top)}H${n(x + tip)}L${n(x + foot)} ${n(y + h)}H${n(fold)}Z`
                : `M${n(x)} ${n(top)}H${n(x - tip)}L${n(x - foot)} ${n(y + h)}H${n(fold)}Z`,
              shades[i],
            );
        });
      return g;
    },
    /* a globe in plain lines over a disc of colour */
    globe(y, h, c, R) {
      const r = Math.min(h / 2.12, W * 0.4),
        t = r * 0.034,
        cx = [W / 2, W * 0.055 + r + t, W * 0.945 - r - t][R.art.i(0, 2)],
        cy = y + h / 2,
        line = `stroke="${c.k}" stroke-width="${n(t)}"`;
      let g = O(cx, cy, r, c.a) + `<g transform="rotate(${R.art.pick([-18, 18, 0])} ${n(cx)} ${n(cy)})">`;
      const oval = (rx) =>
        `M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(r)} 0 1 0 ${n(cx + rx)} ${n(cy)}A${n(rx)} ${n(r)} 0 1 0 ${n(cx - rx)} ${n(cy)}Z`;
      g += P(
        [1, 0.77, 0.42].map((k) => oval(r * k)).join('') + `M${n(cx)} ${n(cy - r)}V${n(cy + r)}`,
        'none',
        line,
      );
      g += P(
        [-0.72, -0.38, 0, 0.38, 0.72]
          .map(
            (k) =>
              `M${n(cx - r * Math.sqrt(1 - k * k))} ${n(cy + r * k)}H${n(cx + r * Math.sqrt(1 - k * k))}`,
          )
          .join(''),
        'none',
        line,
      );
      return g + '</g>';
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
      return `${discs(c.b)}<clipPath id="${id}"><path d="${field}"/></clipPath><g clip-path="url(#${id})">${B(q.x, q.y, q.w, y2 - q.y, c.a)}${discs(c.k)}</g>`;
    },
    /* large square tiles, each a quarter disc, a disc or a fold */
    quarters(y, h, c, R) {
      const q = grid(y, h, [2, 3, 4]),
        pairs = R.art.shuffle([
          [c.bg, c.a],
          [c.a, c.k],
          [c.bg, c.b],
          [c.k, c.b],
          [c.bg, c.k],
          [c.b, c.a],
        ]),
        kinds = R.art.shuffle(['quarter', 'disc', 'quarter', 'fold']),
        s = q.cell;
      let g = '';
      for (let j = 0; j < q.rows; j++)
        for (let i = 0; i < q.cols; i++) {
          const [under, over] = pairs[(i + j * 2) % pairs.length],
            kind = kinds[(i + j * 3) % 4],
            turn = R.art.i(0, 3) * 90,
            x = q.x + i * s,
            y1 = q.y + j * s;
          g +=
            (under === c.bg ? '' : B(x - 0.3, y1 - 0.3, s + 0.6, s + 0.6, under)) +
            (kind === 'disc'
              ? O(x + s / 2, y1 + s / 2, s * 0.4, over)
              : P(
                  kind === 'fold'
                    ? `M0 0H${n(s)}L0 ${n(s)}Z`
                    : `M0 0H${n(s)}A${n(s)} ${n(s)} 0 0 1 0 ${n(s)}Z`,
                  over,
                  `transform="rotate(${turn} ${n(x + s / 2)} ${n(y1 + s / 2)}) translate(${n(x)} ${n(y1)})"`,
                ));
        }
      return g;
    },
    /* pairs of leaves that lean together */
    leaves(y, h, c, R) {
      const q = grid(y, h, [4, 6]),
        s = q.cell,
        e = s * 0.035,
        fills = [...new Set([c.a, c.b, c.d, c.k])],
        first = R.art.i(0, 3);
      let g = '';
      for (let j = 0; j < q.rows; j++)
        for (let i = 0; i < q.cols; i++) {
          const x = q.x + i * s,
            y1 = q.y + j * s,
            m = (i + j) % 2,
            r = (s - 2 * e) * 0.86,
            z = s - 2 * e - r,
            X = (u) => n(m ? x + s - e - u : x + e + u),
            sweep = m ? 0 : 1;
          g += P(
            `M${X(0)} ${n(y1 + e)}H${X(z)}A${n(r)} ${n(r)} 0 0 ${sweep} ${X(z + r)} ${n(y1 + e + r)}V${n(y1 + s - e)}H${X(r)}A${n(r)} ${n(r)} 0 0 ${sweep} ${X(0)} ${n(y1 + e + z)}Z`,
            fills[(first + i + j * 3 + (j >> 1)) % fills.length],
          );
        }
      return g;
    },
    /* rows of half discs that get smaller toward the foot */
    scallop(y, h, c) {
      const x = W * 0.055,
        w = W - 2 * x,
        fills = [c.k, c.a, c.b, c.d];
      /* as many rows as the height holds, then stretched to fill it */
      const counts = [];
      let used = 0;
      for (let k = h > w * 0.8 ? 2 : 3; k < 15 && used + (w / k) * 0.56 <= h; k++) {
        counts.push(k);
        used += (w / k) * 0.56;
      }
      const gap = counts.length > 1 ? (h - used) / (counts.length - 1) : 0;
      let g = '',
        at = y;
      counts.forEach((k, j) => {
        const r = w / k / 2;
        for (let i = 0; i < k; i++)
          g += P(
            `M${n(x + i * 2 * r)} ${n(at)}h${n(2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(-2 * r)} 0Z`,
            fills[j % 4],
          );
        at += r * 1.12 + Math.min(gap, r * 0.6);
      });
      return g;
    },
    /* stripes that cross the whole sheet and step up on a slant halfway */
    lanes(y, h, c, R) {
      const count = 5,
        t = h * 0.1,
        step = t * 1.32,
        rise = h - step * (count - 1) - t,
        x = W * R.art.r(0.3, 0.55) - rise / 2,
        fills = [c.k, c.a, c.b, c.d, c.k];
      const g = fills
        .map((fill, i) => {
          const low = y + rise + t / 2 + i * step,
            /* the corners step along so the stripes stay parallel on the slant */
            u = x + i * step * 0.414;
          return P(
            `M-5 ${n(low)}H${n(u)}L${n(u + rise)} ${n(low - rise)}H${W + 5}`,
            'none',
            `stroke="${fill}" stroke-width="${n(t)}"`,
          );
        })
        .join('');
      return R.art.chance(0.5) ? g : G(`translate(${W} 0) scale(-1 1)`, g);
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
  const names = {
    dots: 'Printed dots',
    swap: 'Swapped discs',
    quarters: 'Quarter discs',
    leaves: 'Leaves',
    scallop: 'Half discs',
    lanes: 'Stripes that turn',
    bowl: 'Disc and stripes',
    tiles: 'Tiles with shadows',
    level: 'Disc and level bars',
    peaks: 'Folded peaks',
    globe: 'Globe',
    loop: 'Loop',
    halves: 'Split disc',
    oval: 'Oval and dot',
    bars: 'Rounded bars',
    bend: 'Ribbon',
    steps: 'Stepped squares',
    orb: 'Melting disc',
    cut: 'Slanted cut',
  };

  SZ.styles.block = {
    name: 'Block',
    palettes: SZ.flat,
    make(d, R, p) {
      const L = lines(d),
        /* the drawing has to stand off the ground, and its colours off each other */
        pool = [p.a, p.b, p.c, p.ink].filter((c) => C.contrast(p.bg, c) >= 1.3),
        a = pool[0] || p.ink,
        b = pool.find((c) => c !== a && C.contrast(a, c) >= 1.15) || p.ink,
        third = pool.find((c) => c !== a && c !== b && C.contrast(c, p.ink) >= 1.3) || a,
        place = R.layout.pick(['top', 'middle', 'bottom', 'side']),
        lean = R.layout.chance(0.5) ? 1 : -1,
        side = place === 'side',
        crisp = [
          'bowl',
          'tiles',
          'level',
          'peaks',
          'globe',
          'swap',
          'quarters',
          'leaves',
          'scallop',
          'lanes',
          'dots',
          'dots',
        ],
        chosen = R.art.pick(['loop', 'halves', 'oval', 'bars', 'bend', 'steps', 'orb', 'cut', ...crisp]),
        kind = side ? 'cut' : chosen,
        /* the crisp drawings look as good flat as they do glowing */
        finish = R.art.pick(crisp.includes(kind) ? ['glow', 'flat'] : ['glow', 'glow', 'glow', 'flat']),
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
      SZ.note('art', names[kind] + (finish === 'glow' ? ', glowing' : ', flat'));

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

      /* the fills: flat, or a gradient that turns through neighbouring hues, so two colours never meet in grey */
      const way = R.colour.chance(0.5) ? 1 : -1,
        lift = C.shift(a, C.L(a) > 0.75 ? -0.06 : 0.1, 0.05, 34 * way),
        /* a dark second colour would turn the gradient to mud, so a paler turn of the first stands in */
        far = C.L(b) > 0.6 ? C.mix(b, lift, 0.2) : C.shift(lift, 0.12, -0.15, 22 * way),
        id = [SZ.id(), SZ.id(), SZ.id()],
        spin = R.art.i(20, 70) * lean,
        ramp = (i, l, x) =>
          `<linearGradient id="${i}" gradientUnits="userSpaceOnUse" ${x}>${l.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op === undefined ? '' : ` stop-opacity="${op}"`}/>`).join('')}</linearGradient>`,
        span = (up) =>
          `x1="${n(W / 2 - Math.sin((spin * Math.PI) / 180) * W * 0.5 * up)}" y1="${n(up > 0 ? y0 : y1)}" x2="${n(W / 2 + Math.sin((spin * Math.PI) / 180) * W * 0.5 * up)}" y2="${n(up > 0 ? y1 : y0)}"`,
        glow = finish === 'glow',
        c = glow
          ? {
              bg: p.bg,
              a: `url(#${id[0]})`,
              b: `url(#${id[1]})`,
              melt: `url(#${id[2]})`,
              k: ink,
              d: third,
              c: `url(#${id[0]})`,
            }
          : { bg: p.bg, a, b, melt: a, k: ink, d: third, c: ink };
      let g = glow
        ? ramp(
            id[0],
            [
              [0.05, a],
              [0.55, lift],
              [1, far],
            ],
            span(1),
          ) +
          ramp(
            id[1],
            [
              [0, b],
              [1, C.shift(b, C.L(b) > 0.8 ? -0.07 : 0.09, 0, 22 * way)],
            ],
            span(-1),
          ) +
          ramp(
            id[2],
            [
              [0.02, a],
              [0.45, lift],
              [0.97, far, 0],
            ],
            `x1="0" y1="${n(y0)}" x2="${n(W * 0.12 * lean)}" y2="${n(y1)}"`,
          )
        : '';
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
        if (glow) {
          const m = SZ.mesh(R.art, [a, lift, far, C.L(b) > 0.6 ? b : far, a], 90, 120),
            x0 = side ? x - Math.abs(t) - 4 : -4,
            box = SZ.id();
          g += `<clipPath id="${box}"><path d="${shape}"/></clipPath><g clip-path="url(#${box})"><image href="${m.url}" x="${n(x0)}" y="${n(y0 - 4)}" width="${n(W + 8 - x0)}" height="${n(h + 8)}" preserveAspectRatio="none"/></g>`;
        } else g += P(shape, a);
      } else {
        const flush = kind === 'steps' || (kind === 'peaks' && place === 'bottom') ? 0 : M,
          a0 = y0 + (place === 'top' ? flush : 0),
          a1 = y1 - (place === 'bottom' ? flush : 0);
        g += draw[kind](a0, a1 - a0, c, R);
      }
      /* the words stay clean vector type above the grain */
      if (glow)
        g = `<g style="isolation:isolate"><g data-flat="1">${B(0, 0, W, H, p.bg)}${g}${SZ.grain(0.55)}</g></g>`;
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
