/* Drawn artwork. Everything is built from paths, so it recolours with the palette and prints at any size. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    n = SZ.n,
    A = (SZ.art = {});
  const P = (d, f, x) => `<path d="${d}" fill="${f}"${x ? ' ' + x : ''}/>`;
  const S = (d, s, w, x) =>
    `<path d="${d}" fill="none" stroke="${s}" stroke-width="${n(w)}"${x ? ' ' + x : ''}/>`;
  const O = (x, y, r, f, more) =>
    `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${more ? ' ' + more : ''}/>`;
  const B = (x, y, w, h, f, r) =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}"${r ? ` rx="${r}"` : ''}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  Object.assign(A, { P, S, O, B, G });
  const pt = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const poly = (pts) => 'M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
  A.poly = poly;
  const cd = (x, y, r) =>
    `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
  A.cd = cd;

  /* ---------- textures ---------- */
  A.dots = function (box, cell, angle, shade, fill) {
    const [x, y, w, h] = box,
      cx = x + w / 2,
      cy = y + h / 2,
      R = Math.hypot(w, h) / 2 + cell,
      ca = Math.cos(angle),
      sa = Math.sin(angle);
    let d = '';
    for (let i = -R; i < R; i += cell)
      for (let j = -R; j < R; j += cell) {
        const px = cx + i * ca - j * sa,
          py = cy + i * sa + j * ca;
        if (px < x - cell || px > x + w + cell || py < y - cell || py > y + h + cell) continue;
        const t = shade((px - x) / w, (py - y) / h);
        if (t > 0.03) d += cd(px, py, cell * 0.72 * Math.sqrt(Math.min(1, t)));
      }
    return P(d, fill);
  };
  A.lines = function (box, gap, angle, w, stroke) {
    const [x, y, bw, h] = box,
      cx = x + bw / 2,
      cy = y + h / 2,
      R = Math.hypot(bw, h) / 2 + gap,
      ca = Math.cos(angle),
      sa = Math.sin(angle);
    let d = '';
    for (let i = -R; i < R; i += gap)
      d += `M${n(cx + i * -sa - R * ca)} ${n(cy + i * ca - R * sa)}L${n(cx + i * -sa + R * ca)} ${n(cy + i * ca + R * sa)}`;
    return S(d, stroke, w);
  };
  A.clip = (d, inner) => {
    const id = SZ.id();
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  };
  /* flecks of bare paper, like a dry screenprint */
  A.wear = function (R, fill, count, box) {
    const [x, y, w, h] = box || [0, 0, SZ.W, SZ.H];
    let d = '';
    for (let i = 0; i < count; i++) {
      const cx = x + R.f() * w,
        cy = y + R.f() * h,
        r = 0.5 + Math.pow(R.f(), 5) * 3.6,
        k = R.i(4, 6),
        a0 = R.f() * 6;
      const p = [];
      for (let j = 0; j < k; j++) {
        const [u, v] = pt(r * R.r(0.5, 1.2), a0 + (j / k) * 6.283);
        p.push([cx + u * R.r(0.8, 1.6), cy + v]);
      }
      d += poly(p);
    }
    return P(d, fill);
  };
  A.jag = function (R, cx, cy, r, amp, step) {
    const p = [];
    const N = Math.round((6.283 * r) / step);
    for (let i = 0; i < N; i++) {
      const [u, v] = pt(r + (R.f() - 0.35) * amp * (R.chance(0.15) ? 2 : 1), (i / N) * 6.283);
      p.push([cx + u, cy + v]);
    }
    return poly(p);
  };

  /* ---------- ornament ---------- */
  A.star = (r, k, inner, rot) => {
    const p = [];
    for (let i = 0; i < k * 2; i++)
      p.push(pt(i % 2 ? r * inner : r, (i * Math.PI) / k - Math.PI / 2 + (rot || 0)));
    return poly(p);
  };
  const spiral = (x, y, r, turns, dir, start) => {
    let d = '';
    const N = Math.round(turns * 14);
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        a = start + dir * t * turns * 6.283,
        q = r * (1 - t * 0.86);
      d += (i ? 'L' : 'M') + n(x + q * Math.cos(a)) + ' ' + n(y + q * Math.sin(a));
    }
    return d;
  };
  A.spiral = spiral;
  /* a leafy bough, mirrored around a small emblem, about w wide */
  A.bough = function (w, col, acc, kind) {
    const k = w / 200,
      leaf = (x, y, a, L) =>
        G(
          `translate(${x} ${y}) rotate(${a})`,
          P(
            `M0 0C${n(L * 0.36)} ${n(-L * 0.3)} ${n(L * 0.28)} ${n(-L * 0.78)} 0 ${n(-L)}C${n(-L * 0.28)} ${n(-L * 0.78)} ${n(-L * 0.36)} ${n(-L * 0.3)} 0 0Z`,
            col,
          ),
        );
    let half = S('M20 4Q58 12 96 -6', col, 2.6, 'stroke-linecap="round"');
    [30, 46, 62, 78].forEach((x, i) => {
      const y = 6 + i * 0.4 - (i > 2 ? 3 : 0),
        L = 19 - i * 2;
      half +=
        leaf(x, y, 38, L) + (kind === 1 ? O(x + 7, y + 9, 3.4 - i * 0.3, acc) : leaf(x, y, 142, L * 0.9));
    });
    half += leaf(94, -5, 74, 14);
    const mid =
      kind === 2
        ? P(A.star(15, 8, 0.45), acc)
        : kind === 1
          ? P('M0 15C-20 0 -16 -15 -7 -15C-2 -15 0 -11 0 -9C0 -11 2 -15 7 -15C16 -15 20 0 0 15Z', acc)
          : P(A.star(16, 4, 0.4), acc);
    return G(`scale(${n(k * 100) / 100})`, half + G('scale(-1 1)', half) + mid);
  };
  A.divider = (w, col) => {
    const h = w / 2;
    return (
      S(`M${-h} 0H-26M26 0H${h}`, col, 2) +
      P(A.star(9, 4, 0.36), col) +
      O(-18, 0, 2.6, col) +
      O(18, 0, 2.6, col) +
      P(`M${-h - 10} 0l10 -5v10ZM${h + 10} 0l-10 -5v10Z`, col)
    );
  };
  A.frame = function (i, col, kind) {
    const W = SZ.W,
      H = SZ.H,
      box = (q, c) =>
        c
          ? `M${q + c} ${q}H${W - q - c}L${W - q} ${q + c}V${H - q - c}L${W - q - c} ${H - q}H${q + c}L${q} ${H - q - c}V${q + c}Z`
          : `M${q} ${q}H${W - q}V${H - q}H${q}Z`;
    if (kind === 1) {
      const st = (q, k) =>
        `M${q + 2 * k} ${q}H${W - q - 2 * k}v${k}h${k}v${k}h${k}V${H - q - 2 * k}h${-k}v${k}h${-k}v${k}H${q + 2 * k}v${-k}h${-k}v${-k}h${-k}V${q + 2 * k}h${k}v${-k}h${k}Z`;
      return S(st(i, 16), col, 6);
    }
    if (kind === 2) return S(box(i), col, 9);
    return S(box(i, 30), col, 6) + S(box(i + 12, 28), col, 1.8);
  };

  /* ---------- landscape ---------- */
  function ridge(R, x, w, y, amp, rough) {
    const a = R.r(0, 6),
      b = R.r(0, 6),
      c = R.r(0, 6),
      f = R.r(0.7, 1.3);
    return (t) =>
      y -
      amp * (0.55 * Math.sin(t * 3.4 * f + a) + 0.3 * Math.sin(t * 7.1 * f + b)) -
      rough * Math.sin(t * 23 + c);
  }
  const pine = (x, y, h) => {
    let r = '',
      l = '';
    for (let i = 1; i <= 4; i++) {
      const yy = y - h + (h * 0.92 * i) / 4,
        ww = h * 0.09 * i + h * 0.03,
        up = yy - h * 0.02;
      r += `L${n(x + ww)} ${n(yy)}L${n(x + ww * 0.45)} ${n(up)}`;
      l = `L${n(x - ww * 0.45)} ${n(up)}L${n(x - ww)} ${n(yy)}` + l;
    }
    return `M${n(x)} ${n(y - h)}${r}L${n(x + h * 0.03)} ${n(y)}L${n(x - h * 0.03)} ${n(y)}${l}Z`;
  };
  A.pine = pine;
  function house(R, x, y, s, wall, roof) {
    const w = s * R.r(1, 1.5),
      h = s * 0.62,
      side = w * 0.55,
      rise = s * 0.5,
      f = R.chance(0.5) ? 1 : -1;
    let g =
      P(
        poly([
          [0, 0],
          [side, 0],
          [side, -h],
          [side / 2, -h - rise],
          [0, -h],
        ]),
        wall,
      ) +
      P(
        poly([
          [side, 0],
          [side + w, 0],
          [side + w, -h],
          [side, -h],
        ]),
        wall,
      );
    g +=
      P(
        poly([
          [side / 2 - 2, -h - rise - 3],
          [side / 2 + w, -h - rise - 3],
          [side + w + 4, -h + 3],
          [side + 3, -h + 3],
        ]),
        roof,
      ) +
      P(
        poly([
          [side / 2, -h - rise - 3],
          [side / 2, -h - rise + 5],
          [-3, -h + 5],
          [-5, -h + 1],
        ]),
        roof,
      );
    g += B(side * 0.36, -h * 0.72, side * 0.28, h * 0.4, roof);
    for (let i = 0; i < 2; i++) g += B(side + w * (0.2 + i * 0.4), -h * 0.68, w * 0.16, h * 0.36, roof);
    return G(`translate(${n(x)} ${n(y)}) scale(${f} 1)`, g);
  }
  function chapel(x, y, s, wall, roof) {
    return G(
      `translate(${n(x)} ${n(y)}) scale(${n((s / 60) * 100) / 100})`,
      B(0, -34, 62, 34, wall) +
        P(
          poly([
            [-3, -32],
            [10, -56],
            [62, -56],
            [68, -32],
          ]),
          roof,
        ) +
        B(-20, -62, 24, 62, wall) +
        P(
          poly([
            [-24, -60],
            [-8, -122],
            [8, -60],
          ]),
          roof,
        ) +
        S('M-8 -136V-120M-13 -130H-3', roof, 2.6) +
        B(-12, -50, 8, 13, roof) +
        B(18, -24, 7, 14, roof) +
        B(34, -24, 7, 14, roof) +
        B(50, -24, 7, 14, roof),
    );
  }
  A.cloud = (x, y, s, f) =>
    P(
      `M${n(x)} ${n(y)}h${n(70 * s)}a${n(9 * s)} ${n(9 * s)} 0 0 0 ${n(-6 * s)} ${n(-16 * s)}a${n(14 * s)} ${n(14 * s)} 0 0 0 ${n(-24 * s)} ${n(-8 * s)}a${n(11 * s)} ${n(11 * s)} 0 0 0 ${n(-19 * s)} ${n(8 * s)}a${n(9 * s)} ${n(9 * s)} 0 0 0 ${n(-21 * s)} ${n(16 * s)}Z`,
      f,
    );
  const birdy = (x, y, s, col) =>
    S(
      `M${n(x - 12 * s)} ${n(y - 5 * s)}Q${n(x - 5 * s)} ${n(y - 9 * s)} ${n(x)} ${n(y)}Q${n(x + 5 * s)} ${n(y - 9 * s)} ${n(x + 12 * s)} ${n(y - 5 * s)}`,
      col,
      2.2 * s,
      'stroke-linecap="round"',
    );

  /* more places, each drawn from back to front inside the same box */
  const views = {
    lake(v) {
      const { R, x, y, w, h, c, u, at, layer, trees } = v,
        shore = y + h * 0.6,
        pk = R.r(0.3, 0.7),
        side = R.chance(0.5) ? 1 : -1;
      const far = (t) =>
          y +
          h * (0.2 + 0.62 * Math.pow(Math.abs(t - pk), 0.85)) +
          6 * Math.sin(t * 39) +
          9 * Math.sin(t * 15),
        near = (t) => y + h * (0.42 - 0.13 * Math.sin((t + pk) * 7)) + 5 * Math.sin(t * 47);
      let g =
        O(at(pk > 0.5 ? 0.22 : 0.78), y + h * 0.17, w * 0.07, c.sun) +
        A.cloud(at(R.r(0.04, 0.2)), y + h * 0.13, w / 850, c.light) +
        A.cloud(at(R.r(0.66, 0.84)), y + h * 0.25, w / 900, c.light) +
        layer(far, c.far) +
        A.clip(cap(v, far, h * 0.17), layer(far, c.light)) +
        layer(near, c.mid) +
        trees(() => shore, 46, h * 0.05, h * 0.13, c.dark, 3) +
        B(x, shore, w, h, c.sky);
      /* the lake mirrors the hills as broken strips */
      let m = '';
      for (let i = 0; i < 9; i++) {
        const Y = shore + h * (0.012 + i * 0.026),
          q = w * (0.5 - i * 0.045) * R.r(0.82, 1.1);
        m += `M${n(at(pk) - q)} ${n(Y)}H${n(at(pk) + q)}`;
      }
      g += S(m, c.mid, h * 0.011, 'stroke-linecap="round"');
      const cx = at(0.5 - side * 0.12),
        cy = shore + h * 0.14;
      g += G(
        `translate(${n(cx)} ${n(cy)}) scale(${n(u * side * 100) / 100} ${n(u * 100) / 100})`,
        P('M-62 -13C-44 -1 44 -1 62 -13C58 10 40 14 0 14S-58 10 -62 -13Z', c.dark) +
          O(-8, -38, 8, c.dark) +
          P('M-20 -3L-16 -29H0L6 -3Z', c.sun) +
          S('M-22 -34L22 16', c.dark, 4, 'stroke-linecap="round"') +
          S('M-74 20H-20M4 24H66', c.dark, 3, 'stroke-linecap="round"'),
      );
      const bank = (t) => y + h * (0.93 - 0.17 * Math.pow(side > 0 ? t : 1 - t, 2.2)) + 3 * Math.sin(t * 19);
      g += layer(bank, c.dark);
      let d = '';
      for (let i = 0; i < 9; i++) {
        const t = side > 0 ? R.r(0.72, 1) : R.r(0, 0.28);
        d += pine(at(t), bank(t) + h * 0.03, h * R.r(0.26, 0.5));
      }
      for (let i = 0; i < 5; i++) {
        const t = side > 0 ? R.r(0, 0.14) : R.r(0.86, 1);
        d += pine(at(t), bank(t) + h * 0.04, h * R.r(0.14, 0.24));
      }
      return g + P(d, c.dark);
    },
    farm(v) {
      const { R, x, y, w, h, c, u, at, layer, trees } = v,
        hz = y + h * 0.42,
        vx = at(R.r(0.35, 0.65)),
        side = R.chance(0.5) ? 1 : -1,
        f1 = ridge(R, x, w, hz, h * 0.05, 1),
        f2 = (t) => y + h * 0.58 - h * 0.03 * Math.sin(t * 3.1);
      let g =
        O(at(0.5 - side * 0.24), y + h * 0.24, w * 0.09, c.sun) +
        A.cloud(at(0.08), y + h * 0.13, w / 780, c.light) +
        A.cloud(at(0.72), y + h * 0.2, w / 860, c.light) +
        layer(f1, c.far) +
        trees(f1, 16, h * 0.04, h * 0.08, c.dark, 4) +
        layer(f2, c.mid);
      /* ploughed rows run to a single point */
      let rows = '';
      for (let i = -13; i <= 13; i++) {
        const a = vx + i * w * 0.012,
          b = vx + i * w * 0.13;
        rows += `M${n(a - 0.6)} ${n(f2(0.5))}L${n(b - w * 0.018)} ${n(y + h + 5)}H${n(b + w * 0.018)}L${n(a + 0.6)} ${n(f2(0.5))}Z`;
      }
      g += A.clip(
        `M${x} ${n(f2(0))}Q${n(at(0.5))} ${n(f2(0.5) - h * 0.02)} ${x + w} ${n(f2(1))}V${y + h + 5}H${x}Z`,
        P(rows, c.dark),
      );
      const barn = G(
        `translate(${n(at(0.5 + side * 0.24))} ${n(y + h * 0.63)}) scale(${n(u * 118) / 100})`,
        B(62, -112, 30, 112, c.light) +
          P('M58 -110Q77 -140 96 -110Z', c.dark) +
          S('M62 -84H92M62 -56H92M62 -28H92', c.dark, 2.5) +
          P('M-56 0V-54L-40 -82L0 -100L40 -82L56 -54V0Z', c.light) +
          S(
            'M-62 -50L-43 -85L0 -105L43 -85L62 -50',
            c.dark,
            8,
            'stroke-linejoin="round" stroke-linecap="round"',
          ) +
          B(-23, -42, 46, 42, c.dark) +
          S('M-21 -40L21 -2M21 -40L-21 -2', c.light, 3) +
          B(-9, -76, 18, 18, c.dark),
      );
      const mill = G(
        `translate(${n(at(0.5 - side * 0.31))} ${n(y + h * 0.61)}) scale(${n(u * 100) / 100})`,
        S('M-20 0L-5 -112L5 -112L20 0M-15 -36H15M-11 -68H11M-17 -36L11 -68M17 -36L-11 -68', c.dark, 4) +
          G(
            'translate(0 -116)',
            Array.from({ length: 10 }, (_, i) =>
              P('M-3 -6L-8 -40H8L3 -6Z', c.dark, `transform="rotate(${i * 36})"`),
            ).join('') + O(0, 0, 7, c.light),
          ),
      );
      return g + mill + barn;
    },
    city(v) {
      const { R, x, y, w, h, c, u, at } = v,
        base = y + h * 0.72;
      let g =
        O(at(R.r(0.25, 0.75)), y + h * 0.36, w * 0.15, c.sun) +
        A.cloud(at(0.06), y + h * 0.16, w / 800, c.light) +
        A.cloud(at(0.74), y + h * 0.1, w / 850, c.light);
      const row = (k, lo, hi, col, win, foot) => {
        let o = '',
          X = x - 8,
          i = 0;
        while (X < x + w) {
          const bw = (w / k) * R.r(0.7, 1.3),
            mid = 1 - Math.abs((X + bw / 2 - x) / w - 0.5) * 0.9,
            bh = h * R.r(lo, hi) * (0.55 + mid * 0.6),
            top = foot - bh,
            kind = R.i(0, 4),
            cx = X + bw / 2;
          o += B(X, top, bw + 0.5, y + h - top, col);
          if (kind === 1)
            o += P(`M${n(X)} ${n(top + 1)}L${n(cx)} ${n(top - bw * 0.5)}L${n(X + bw)} ${n(top + 1)}Z`, col);
          if (kind === 2)
            o +=
              B(X + bw * 0.2, top - h * 0.03, bw * 0.6, h * 0.04, col) +
              B(X + bw * 0.36, top - h * 0.06, bw * 0.28, h * 0.04, col) +
              B(cx - 1.5, top - h * 0.13, 3, h * 0.08, col);
          if (kind === 3)
            o += P(`M${n(X)} ${n(top + 1)}Q${n(cx)} ${n(top - bw * 0.7)} ${n(X + bw)} ${n(top + 1)}Z`, col);
          if (kind === 4)
            o += P(`M${n(X)} ${n(top + 1)}V${n(top - bw * 0.36)}L${n(X + bw)} ${n(top + 1)}Z`, col);
          if (win) {
            const nx = Math.max(2, Math.round(bw / (15 * u))),
              st = bw / (nx + 0.6),
              sy = 21 * u;
            for (let a = 0; a < nx; a++)
              for (let b = 0; top + sy * (b + 1) < foot - sy * 0.4; b++)
                if (R.chance(0.62))
                  o += B(X + st * (a + 0.5), top + sy * (b + 0.7), st * 0.56, sy * 0.52, win);
          }
          X += bw + (win ? 3 * u : 0);
          if (i++ > 40) break;
        }
        return o;
      };
      g +=
        row(15, 0.3, 0.52, c.far, null, base) +
        row(9, 0.16, 0.4, c.dark, c.light, base) +
        B(x, base, w, h, c.mid);
      /* an arched bridge over the river */
      const by = y + h * 0.86,
        th = h * 0.045,
        k = 4,
        sp = w / k;
      let arches = '';
      for (let i = 0; i < k; i++)
        arches += `M${n(x + i * sp + sp * 0.07)} ${n(y + h + 6)}V${n(by + h * 0.12)}Q${n(x + (i + 0.5) * sp)} ${n(by - h * 0.05)} ${n(x + (i + 0.93) * sp)} ${n(by + h * 0.12)}V${n(y + h + 6)}Z`;
      let gl = '';
      for (let i = 0; i < 12; i++)
        gl += `M${n(at(R.r(0, 0.9)))} ${n(base + h * R.r(0.02, 0.1))}h${n(w * R.r(0.03, 0.1))}`;
      g += S(gl, c.light, 3, 'stroke-linecap="round"') + B(x, by - th * 0.4, w, h, c.dark) + P(arches, c.mid);
      let lamp = '';
      for (let i = 0; i <= k; i++) lamp += `M${n(x + i * sp)} ${n(by)}V${n(by - h * 0.1)}`;
      g += S(lamp, c.dark, 4 * u);
      for (let i = 0; i <= k; i++)
        g += O(x + i * sp, by - h * 0.1, 7.5 * u, c.light, `stroke="${c.dark}" stroke-width="2.5"`);
      return g;
    },
    forest(v) {
      const { R, y, w, h, c, u, at, layer } = v,
        mx = R.r(0.32, 0.68);
      let g =
        O(at(mx), y + h * 0.36, w * 0.2, c.sun) +
        birdy(at(mx - 0.06), y + h * 0.3, 1.3 * u, c.dark) +
        birdy(at(mx + 0.05), y + h * 0.24, u, c.dark);
      const wall = (y0, lo, hi, k, col) => {
        let d = '';
        for (let i = 0; i < k; i++) d += pine(at((i + R.r(0.1, 0.9)) / k), y0 + h * 0.03, h * R.r(lo, hi));
        return layer((t) => y0 + 4 * Math.sin(t * 9), col) + P(d, col);
      };
      g += wall(y + h * 0.62, 0.16, 0.32, 24, c.far) + wall(y + h * 0.72, 0.12, 0.26, 20, c.mid);
      const f = (t) => y + h * 0.88 + h * 0.035 * Math.sin(t * 6 + 1);
      let tr = '';
      for (const t of [R.r(0.02, 0.05), R.r(0.13, 0.18), R.r(0.83, 0.88), R.r(0.95, 0.99)]) {
        const X = at(t),
          q = w * R.r(0.018, 0.028);
        tr += `M${n(X - q)} ${n(y - 5)}H${n(X + q)}L${n(X + q * 1.2)} ${n(y + h * 0.8)}Q${n(X + q * 1.5)} ${n(y + h * 0.92)} ${n(X + q * 3)} ${n(y + h)}H${n(X - q * 3)}Q${n(X - q * 1.5)} ${n(y + h * 0.92)} ${n(X - q * 1.2)} ${n(y + h * 0.8)}Z`;
        const s = R.chance(0.5) ? 1 : -1;
        for (const [b, l] of [
          [R.r(0.1, 0.2), 0.09],
          [R.r(0.3, 0.42), 0.07],
        ])
          tr += `M${n(X)} ${n(y + h * (b + 0.05))}Q${n(X + s * w * l * 0.6)} ${n(y + h * b)} ${n(X + s * w * l)} ${n(y + h * (b - 0.09))}Q${n(X + s * w * l * 0.5)} ${n(y + h * (b - 0.02))} ${n(X)} ${n(y + h * (b + 0.01))}Z`;
      }
      g += layer(f, c.dark) + P(tr, c.dark);
      let gr = '';
      for (let i = 0; i < 40; i++) {
        const t = R.f(),
          X = at(t),
          Y = f(t) + 3,
          H = h * R.r(0.02, 0.05);
        gr += `M${n(X - 4)} ${n(Y)}Q${n(X)} ${n(Y - H * 0.6)} ${n(X + 6)} ${n(Y - H)}Q${n(X + 5)} ${n(Y - H * 0.4)} ${n(X + 5)} ${n(Y)}Z`;
      }
      g += P(gr, c.dark);
      if (v.guest) return g;
      const s = R.chance(0.5) ? 1 : -1,
        X = R.r(0.42, 0.58);
      return (
        g +
        G(
          `translate(${n(at(X))} ${n(f(X) + 5)}) scale(${n(s * u * 105) / 100} ${n(u * 105) / 100})`,
          P(
            'M-52 -84C-30 -92 6 -90 26 -88L40 -128L36 -136L46 -138C54 -144 62 -142 66 -134L82 -124L78 -116L60 -114L48 -74C44 -62 38 -58 36 -52L40 0H32L24 -48C4 -42 -20 -44 -34 -50L-40 -28L-36 0H-44L-52 -30L-54 -52C-60 -62 -60 -76 -52 -84ZM-40 -48L-26 0H-34L-50 -44ZM22 -50L16 0H24L34 -48Z',
            c.dark,
          ) +
            S(
              'M50 -138C40 -152 26 -156 20 -176M34 -152C26 -152 20 -154 14 -160M54 -140C56 -156 66 -162 66 -182M58 -154C66 -156 74 -160 78 -168',
              c.dark,
              5,
              'stroke-linecap="round" stroke-linejoin="round"',
            ),
        )
      );
    },
    tropics(v) {
      const { R, x, y, w, h, c, u, at, layer, wave } = v,
        hz = y + h * 0.54,
        side = R.chance(0.5) ? 1 : -1,
        vx = at(0.5 - side * 0.12),
        vw = w * 0.36;
      let g =
        O(at(0.5 + side * 0.22), y + h * 0.33, w * 0.12, c.sun) +
        A.cloud(at(0.5 - side * 0.4 - 0.05), y + h * 0.2, w / 800, c.light) +
        birdy(at(0.5 + side * 0.06), y + h * 0.2, 1.4 * u, c.dark) +
        birdy(at(0.5 + side * 0.11), y + h * 0.15, u, c.dark);
      g +=
        P(
          `M${n(vx - vw)} ${n(hz + 3)}Q${n(vx - vw * 0.36)} ${n(hz - h * 0.09)} ${n(vx - vw * 0.13)} ${n(hz - h * 0.33)}L${n(vx - vw * 0.04)} ${n(hz - h * 0.3)}L${n(vx + vw * 0.05)} ${n(hz - h * 0.32)}L${n(vx + vw * 0.13)} ${n(hz - h * 0.31)}Q${n(vx + vw * 0.42)} ${n(hz - h * 0.08)} ${n(vx + vw)} ${n(hz + 3)}Z`,
          c.far,
        ) +
        P(
          `M${n(vx + vw * 0.02)} ${n(hz - h * 0.3)}L${n(vx + vw * 0.05)} ${n(hz - h * 0.32)}L${n(vx + vw * 0.13)} ${n(hz - h * 0.31)}Q${n(vx + vw * 0.42)} ${n(hz - h * 0.08)} ${n(vx + vw)} ${n(hz + 3)}H${n(vx + vw * 0.3)}Q${n(vx + vw * 0.16)} ${n(hz - h * 0.12)} ${n(vx + vw * 0.02)} ${n(hz - h * 0.3)}Z`,
          c.dark,
        ) +
        B(x, hz, w, h, c.mid);
      let gl = '';
      for (let i = 0; i < 9; i++) {
        const L = w * 0.1 * (1 - i * 0.06) * R.r(0.5, 1);
        gl += `M${n(at(0.5 + side * 0.22) - L)} ${n(hz + h * (0.02 + i * 0.022))}h${n(2 * L)}`;
      }
      g += S(gl, c.sun, 4 * u, 'stroke-linecap="round"') + wave(y + h * 0.8, 12 * u, w / 8, c.light);
      const sand = (t) => y + h * (0.93 - 0.13 * Math.pow(side > 0 ? 1 - t : t, 1.6));
      g += layer(sand, c.dark);
      const palm = (t, H, lean) => {
        const X = at(t),
          Y = sand(t) + 8,
          tx = X + lean * H * 0.3,
          ty = Y - H;
        let o = P(
            `M${n(X - H * 0.035)} ${n(Y)}Q${n(X - lean * H * 0.05)} ${n(Y - H * 0.55)} ${n(tx - H * 0.012)} ${n(ty)}H${n(tx + H * 0.014)}Q${n(X + H * 0.035 - lean * H * 0.03)} ${n(Y - H * 0.5)} ${n(X + H * 0.04)} ${n(Y)}Z`,
            c.dark,
          ),
          d = '';
        [
          [-1, -0.06, 0.2],
          [-0.82, -0.42, -0.1],
          [-0.36, -0.62, -0.36],
          [0.36, -0.62, -0.36],
          [0.82, -0.42, -0.1],
          [1, -0.06, 0.2],
          [0.55, 0.12, 0.42],
          [-0.55, 0.12, 0.42],
        ].forEach(([a, b, e]) => {
          const L = H * 0.44;
          d += `M${n(tx)} ${n(ty)}Q${n(tx + a * L * 0.55)} ${n(ty + b * L * 1.1 - L * 0.12)} ${n(tx + a * L)} ${n(ty + e * L)}Q${n(tx + a * L * 0.5)} ${n(ty + b * L * 0.55 + L * 0.02)} ${n(tx)} ${n(ty + H * 0.03)}Z`;
        });
        return (
          o +
          P(d, c.dark) +
          O(tx - H * 0.025, ty + H * 0.035, H * 0.026, c.dark) +
          O(tx + H * 0.03, ty + H * 0.03, H * 0.026, c.dark)
        );
      };
      const e = side > 0 ? 0 : 1,
        k = side;
      return (
        g +
        palm(e + k * 0.1, h * 0.72, k) +
        palm(e + k * 0.2, h * 0.5, k * 1.2) +
        palm(e + k * 0.05, h * 0.42, -k * 0.2) +
        G(
          `translate(${n(at(0.5 + side * 0.2))} ${n(y + h * 0.71)}) scale(${n(u * 70) / 100})`,
          P('M-46 0H50L36 20H-34Z', c.dark) +
            P('M-2 -8V-104L-44 -8Z', c.light) +
            P('M4 -8V-116C40 -80 48 -40 50 -8Z', c.light) +
            S('M1 0V-118', c.dark, 3),
        )
      );
    },
    canyon(v) {
      const { R, x, y, w, h, c, u, at } = v,
        gap = R.r(0.44, 0.56);
      let g =
        O(at(gap), y + h * 0.3, w * 0.12, c.sun) +
        A.cloud(at(0.34), y + h * 0.12, w / 850, c.light) +
        birdy(at(gap + 0.1), y + h * 0.16, 1.3 * u, c.dark) +
        birdy(at(gap + 0.15), y + h * 0.21, u, c.dark);
      /* stepped cliffs close in from both sides */
      const cliff = (dir, reach, top, col, line) => {
        const e = dir > 0 ? x : x + w,
          st = 6;
        let d = `M${n(e - dir * 8)} ${n(y + h + 6)}V${n(y + h * top)}`;
        const steps = [];
        for (let i = 0; i < st; i++) {
          const a = reach * (0.42 + (0.58 * (i + R.r(0.4, 1))) / st),
            Y = top + ((1 - top) * i) / st,
            Yb = top + ((1 - top) * (i + 1)) / st;
          d += `L${n(e + dir * w * a)} ${n(y + h * Y)}L${n(e + dir * w * (a + 0.012))} ${n(y + h * (Yb - 0.02))}`;
          steps.push([a, Y]);
        }
        d += `V${n(y + h + 6)}Z`;
        let s = '';
        for (let i = 0; i < 12; i++) {
          const Y = top + ((1 - top) * (i + 0.6)) / 12;
          s += B(e + (dir > 0 ? 0 : -w), y + h * Y, w, h * (i % 3 ? 0.006 : 0.016), line);
        }
        return P(d, col) + A.clip(d, s);
      };
      g +=
        cliff(1, gap - 0.1, 0.36, c.far, c.mid) +
        cliff(-1, 0.9 - gap, 0.3, c.far, c.mid) +
        cliff(1, gap - 0.17, 0.46, c.mid, c.dark) +
        cliff(-1, 0.83 - gap, 0.5, c.mid, c.dark);
      const s = R.chance(0.5) ? 1 : -1;
      g +=
        P(
          `M${x} ${n(y + h * 0.82)}Q${n(at(gap))} ${n(y + h * 0.58)} ${x + w} ${n(y + h * 0.82)}V${n(y + h + 6)}H${x}Z`,
          c.far,
        ) +
        P(
          `M${n(at(gap) - 3)} ${n(y + h * 0.7)}C${n(at(gap + 0.16 * s))} ${n(y + h * 0.75)} ${n(at(gap - 0.22 * s))} ${n(y + h * 0.82)} ${n(at(gap - 0.06))} ${n(y + h + 6)}H${n(at(gap + 0.18))}C${n(at(gap - 0.06 * s))} ${n(y + h * 0.84)} ${n(at(gap + 0.26 * s))} ${n(y + h * 0.76)} ${n(at(gap) + 3)} ${n(y + h * 0.7)}Z`,
          c.light,
        );
      const rock = (dir) => {
        const e = dir > 0 ? x : x + w;
        return (
          P(
            `M${n(e - dir * 8)} ${n(y + h * 0.7)}L${n(e + dir * w * 0.1)} ${n(y + h * 0.71)}L${n(e + dir * w * 0.13)} ${n(y + h * 0.79)}L${n(e + dir * w * 0.24)} ${n(y + h * 0.81)}L${n(e + dir * w * 0.27)} ${n(y + h * 0.91)}L${n(e + dir * w * 0.36)} ${n(y + h + 6)}H${n(e - dir * 8)}Z`,
            c.dark,
          ) +
          P(
            pine(e + dir * w * 0.05, y + h * 0.72, h * 0.24) +
              pine(e + dir * w * 0.095, y + h * 0.73, h * 0.17) +
              pine(e + dir * w * 0.19, y + h * 0.83, h * 0.15),
            c.dark,
          )
        );
      };
      return g + rock(1) + rock(-1);
    },
    harbour(v) {
      const { R, x, y, w, h, c, u, at, layer, wave } = v,
        quay = y + h * 0.64,
        f = ridge(R, x, w, y + h * 0.36, h * 0.09, 2);
      let g =
        O(at(R.r(0.2, 0.8)), y + h * 0.2, w * 0.08, c.sun) +
        A.cloud(at(0.1), y + h * 0.12, w / 850, c.light) +
        A.cloud(at(0.62), y + h * 0.17, w / 800, c.light) +
        layer(f, c.far);
      const N = 8,
        bw = (w * 1.02) / N,
        cols = R.shuffle([c.light, c.sun, c.mid, c.light, c.sky, c.sun, c.light, c.mid]);
      for (let i = 0; i < N; i++) {
        const X = x - w * 0.01 + i * bw,
          bh = h * R.r(0.21, 0.31),
          top = quay - bh,
          col = cols[i],
          pane = col === c.mid ? c.light : c.dark,
          kind = R.i(0, 2),
          cx = X + bw / 2,
          line = `stroke="${c.dark}" stroke-width="3" stroke-linejoin="round"`;
        g +=
          kind === 0
            ? P(
                `M${n(X)} ${n(top)}L${n(cx)} ${n(top - bw * 0.62)}L${n(X + bw)} ${n(top)}V${n(quay)}H${n(X)}Z`,
                col,
                line,
              )
            : kind === 1
              ? P(
                  `M${n(X)} ${n(quay)}V${n(top)}H${n(X + bw * 0.16)}V${n(top - bw * 0.2)}H${n(X + bw * 0.32)}V${n(top - bw * 0.4)}H${n(X + bw * 0.68)}V${n(top - bw * 0.2)}H${n(X + bw * 0.84)}V${n(top)}H${n(X + bw)}V${n(quay)}Z`,
                  col,
                  line,
                )
              : P(`M${n(X)} ${n(top)}H${n(X + bw)}V${n(quay)}H${n(X)}Z`, col, line) +
                P(
                  `M${n(X - 2)} ${n(top + 1)}L${n(X + bw * 0.14)} ${n(top - bw * 0.42)}H${n(X + bw * 0.86)}L${n(X + bw + 2)} ${n(top + 1)}Z`,
                  c.dark,
                );
        const nr = Math.max(2, Math.floor(bh / (h * 0.085)));
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < nr; b++) {
            const door = b === nr - 1 && a === 1,
              Y = top + (bh * (b + 0.2)) / nr;
            g += B(X + bw * (0.16 + a * 0.26), Y, bw * 0.16, door ? quay - Y : (bh / nr) * 0.56, pane);
          }
      }
      g += B(x, quay, w, h, c.mid) + B(x, quay - 2, w, h * 0.028, c.dark);
      let gl = '';
      for (let i = 0; i < 20; i++)
        gl += `M${n(at(R.r(-0.02, 0.92)))} ${n(quay + h * R.r(0.05, 0.2))}h${n(w * R.r(0.03, 0.11))}`;
      g += S(gl, c.light, 3 * u, 'stroke-linecap="round"');
      const boat = (t, yy, s, col) =>
        G(
          `translate(${n(at(t))} ${n(yy)}) scale(${n(s * u * 100) / 100} ${n(Math.abs(s) * u * 100) / 100})`,
          S('M4 -16V-126M4 -120L60 -18M4 -120L-58 -20', c.dark, 3) +
            P('M9 -24V-108L48 -24Z', c.light, `stroke="${c.dark}" stroke-width="3" stroke-linejoin="round"`) +
            P('M-34 -40H-2V-14H-34Z', c.light, `stroke="${c.dark}" stroke-width="3"`) +
            B(-26, -34, 9, 9, c.dark) +
            P('M-66 -18H74L56 18H-50Z', c.dark) +
            S('M-60 -8H68', col, 5),
        );
      g += boat(R.r(0.2, 0.3), y + h * 0.79, 1, c.sun) + boat(R.r(0.68, 0.78), y + h * 0.84, -1.2, c.light);
      return g + wave(y + h * 0.93, 12 * u, w / 8, c.dark);
    },
    camp(v) {
      const { R, y, w, h, c, u, at, layer, trees } = v,
        pk = R.r(0.3, 0.7),
        mt = (t) =>
          y +
          h * (0.24 + 0.56 * Math.pow(Math.abs(t - pk), 0.8)) +
          6 * Math.sin(t * 37) +
          8 * Math.sin(t * 16),
        m2 = (t) => y + h * (0.5 - 0.11 * Math.sin((t - pk) * 6 + 1.2)) + 4 * Math.sin(t * 51),
        mx = at(pk > 0.5 ? 0.2 : 0.8),
        my = y + h * 0.16,
        r = w * 0.055;
      let g = O(mx, my, r, c.sun) + O(mx + r * 0.45, my - r * 0.2, r * 0.86, c.sky),
        st = '';
      for (let i = 0; i < 26; i++) {
        const X = at(R.r(0.02, 0.98)),
          Y = y + h * R.r(0.02, 0.34),
          q = R.r(3, 8) * u;
        if (Math.hypot(X - mx, Y - my) < r * 1.5) continue;
        st += `M${n(X)} ${n(Y - q)}L${n(X + q * 0.25)} ${n(Y - q * 0.25)}L${n(X + q)} ${n(Y)}L${n(X + q * 0.25)} ${n(Y + q * 0.25)}L${n(X)} ${n(Y + q)}L${n(X - q * 0.25)} ${n(Y + q * 0.25)}L${n(X - q)} ${n(Y)}L${n(X - q * 0.25)} ${n(Y - q * 0.25)}Z`;
      }
      g += P(st, c.dark === c.sky ? c.light : C.contrast(c.light, c.sky) > 1.5 ? c.light : c.dark);
      g += layer(mt, c.far) + A.clip(cap(v, mt, h * 0.14), layer(mt, c.light)) + layer(m2, c.mid);
      const f = (t) => y + h * 0.78 + h * 0.03 * Math.sin(t * 5 + 2);
      g += trees(() => y + h * 0.76, 40, h * 0.1, h * 0.24, c.dark, 4) + layer(f, c.dark);
      let d = '';
      for (let i = 0; i < 12; i++) {
        const t = i % 2 ? R.r(0, 0.17) : R.r(0.83, 1);
        d += pine(at(t), f(t) + h * 0.12, h * R.r(0.34, 0.6));
      }
      g += P(d, c.dark);
      const s = R.chance(0.5) ? 1 : -1;
      return (
        g +
        G(
          `translate(${n(at(0.5 - s * 0.08))} ${n(y + h * 0.9)}) scale(${n(s * u * 125) / 100} ${n(u * 125) / 100})`,
          P('M-10 -92L78 -72L112 0H52Z', c.mid) +
            P('M-10 -92L52 0H-72Z', c.light) +
            P('M-10 -80L14 0H-34Z', c.sun) +
            S('M-10 -92L-78 8M-10 -92L58 8', c.light, 4, 'stroke-linecap="round"'),
        ) +
        G(
          `translate(${n(at(0.5 + s * 0.16))} ${n(y + h * 0.92)}) scale(${n(u * 100) / 100})`,
          P(
            'M0 -56C20 -34 30 -20 18 0H-18C-32 -18 -14 -28 -12 -42C-6 -36 -4 -34 -2 -30C4 -38 4 -46 0 -56Z',
            c.sun,
          ) +
            P('M2 -26C12 -14 12 -6 6 0H-7C-13 -10 -2 -14 2 -26Z', c.light) +
            S('M-30 6L28 -4M-28 -4L30 6', c.light, 7, 'stroke-linecap="round"'),
        )
      );
    },
  };
  /* the snowy top of a peak, ending in a jagged line */
  const cap = (v, f, depth) => {
    let hi = 1e9,
      at0 = 0.5;
    for (let i = 0; i <= 60; i++)
      if (f(i / 60) < hi) {
        hi = f(i / 60);
        at0 = i / 60;
      }
    const Y = hi + depth,
      w = 0.5;
    let d = `M${n(v.at(at0 - w))} ${n(v.y - 5)}`;
    for (let i = 0; i <= 28; i++)
      d += `L${n(v.at(at0 - w + (2 * w * i) / 28))} ${n(Y + (i % 2 ? depth * 0.34 : -depth * 0.12) * (1 + 0.5 * Math.sin(i * 2.3)))}`;
    return d + `L${n(v.at(at0 + w))} ${n(v.y - 5)}Z`;
  };

  /* the order matters: a code finds its scene by position */
  A.views = {
    framed: [
      'lake',
      'village',
      'farm',
      'city',
      'forest',
      'desert',
      'tropics',
      'canyon',
      'harbour',
      'sea',
      'camp',
    ],
    arched: [
      'desert',
      'lake',
      'desert',
      'farm',
      'city',
      'forest',
      'tropics',
      'sea',
      'village',
      'canyon',
      'harbour',
      'camp',
    ],
  };
  /* c: {sky, far, mid, near, dark, light, sun}. Fills the box; clip it yourself. */
  A.scene = function (kind, R, x, y, w, h, c, o) {
    o = o || {};
    let g = B(x, y, w, h, c.sky);
    const at = (t) => x + t * w;
    const layer = (f, col) => {
      const p = [];
      for (let i = 0; i <= 60; i++) p.push([at(i / 60), f(i / 60)]);
      p.push([x + w, y + h + 5], [x, y + h + 5]);
      return P(poly(p), col);
    };
    const sunx = at(R.r(0.25, 0.75));
    if (views[kind]) {
      const trees = (f, k, lo, hi, col, drop) => {
        let d = '';
        for (let i = 0; i < k; i++) {
          const t = R.f();
          d += pine(at(t), f(t) + R.r(1, drop), R.r(lo, hi));
        }
        return P(d, col);
      };
      const wave = (yy, amp, len, col) => {
        let d = `M${x} ${n(yy)}`;
        for (let X = x; X < x + w + len; X += len)
          d += `q${n(len * 0.3)} ${n(-amp * 1.7)} ${n(len * 0.62)} ${n(-amp * 0.4)}q${n(-len * 0.12)} ${n(amp * 0.5)} ${n(len * 0.38)} ${n(amp * 0.4)}`;
        return P(d + `V${n(y + h + 5)}H${x}Z`, col);
      };
      g += views[kind]({
        R,
        x,
        y,
        w,
        h,
        c,
        u: Math.min(h / 420, w / 700),
        at,
        layer,
        trees,
        wave,
        guest: o.guest,
      });
      if (o.guest)
        g += G(
          `translate(${n(at(0.5))} ${n(y + h * 0.95)}) scale(${n((h / 400) * 100) / 100})`,
          A.sitter(o.guest, c.guest || c.light),
        );
    } else if (kind === 'village') {
      const pk = R.r(0.4, 0.7),
        mt = (t) =>
          y +
          h * (0.08 + 0.5 * Math.pow(Math.abs(t - pk), 0.8)) +
          7 * Math.sin(t * 41) +
          5 * Math.sin(t * 67) +
          9 * Math.sin(t * 17);
      if (o.sun) g += O(at(pk > 0.55 ? 0.24 : 0.78), y + h * 0.14, w * 0.075, c.sun);
      g +=
        A.cloud(at(R.r(0.05, 0.2)), y + h * 0.16, w / 800, c.light) +
        A.cloud(at(R.r(0.7, 0.85)), y + h * R.r(0.02, 0.1), w / 900, c.light) +
        layer(mt, c.light);
      const f1 = ridge(R, x, w, y + h * 0.47, h * 0.09, 3),
        f2 = ridge(R, x, w, y + h * 0.63, h * 0.07, 2),
        f3 = ridge(R, x, w, y + h * 0.84, h * 0.05, 2);
      const trees = (f, k, lo, hi, col, drop) => {
        let d = '';
        const cl = [R.f(), R.f(), R.f()];
        for (let i = 0; i < k; i++) {
          const t = Math.min(0.99, Math.max(0.01, R.chance(0.75) ? R.pick(cl) + R.r(-0.09, 0.09) : R.f()));
          d += pine(at(t), f(t) + R.r(2, drop), R.r(lo, hi), col);
        }
        return P(d, col);
      };
      g += layer(f1, c.mid) + trees(f1, 34, h * 0.05, h * 0.085, c.dark, h * 0.03);
      const road = (y0, y1, s) => {
        const a = R.r(0.3, 0.7),
          b = a + s * 0.22;
        return `M${n(at(a))} ${n(y0)}C${n(at(b))} ${n(y0 + (y1 - y0) * 0.25)} ${n(at(a - s * 0.25))} ${n(y0 + (y1 - y0) * 0.45)} ${n(at(a + s * 0.02))} ${n(y0 + (y1 - y0) * 0.62)}S${n(at(b))} ${n(y1 - 8)} ${n(at(b + s * 0.12))} ${n(y1)}`;
      };
      g +=
        layer((t) => f2(t), c.far || c.mid) +
        S(road(y + h * 0.66, y + h * 0.95, 1), c.sky, h * 0.022, 'stroke-linecap="round"') +
        trees(f2, 26, h * 0.06, h * 0.1, c.dark, h * 0.05);
      const base = R.r(0.12, 0.5);
      const spots = [];
      for (let i = 0; i < 9; i++)
        spots.push([
          base + (i % 5) * 0.095 + R.r(-0.012, 0.012),
          (i < 5 ? 0.02 : 0.105) * h + R.r(0, 0.02) * h,
        ]);
      spots
        .sort((p, q) => p[1] - q[1])
        .forEach(([t, dy], i) => {
          const Y = f2(t) + h * 0.045 + dy;
          g +=
            i === 2
              ? chapel(at(t), Y, h * 0.1, c.light, c.dark)
              : house(R, at(t), Y, h * 0.058, c.light, c.dark);
        });
      g += layer(f3, c.dark);
      let d = '';
      for (let i = 0; i < 26; i++) {
        const t = i < 15 ? (R.chance(0.5) ? R.r(0, 0.24) : R.r(0.76, 1)) : R.f();
        const edge = Math.abs(t - 0.5) * 2;
        d += pine(at(t), f3(t) + h * 0.06, h * (0.09 + 0.2 * edge * edge) * R.r(0.8, 1.15), c.dark);
      }
      g += P(d, c.dark);
      if (o.guest)
        g += G(
          `translate(${n(at(0.5))} ${n(f3(0.5) + 6)}) scale(${n((h / 400) * 100) / 100})`,
          A.sitter(o.guest, c.guest || c.dark),
        );
    } else if (kind === 'desert') {
      g += O(sunx, y + h * 0.4, w * 0.13, c.sun);
      for (let i = 0; i < 4; i++) g += B(x, y + h * (0.36 + i * 0.045), w, 2 + i * 2.2, c.sky);
      const mesa = (cx, ww, top, col) => {
        const l = at(cx - ww),
          r = at(cx + ww),
          yy = y + h * top,
          bb = y + h * 0.66;
        return (
          P(
            `M${n(l - 34)} ${n(bb)}L${n(l - 8)} ${n(yy + h * 0.1)}L${n(l)} ${n(yy)}H${n(r)}L${n(r + 9)} ${n(yy + h * 0.1)}L${n(r + 38)} ${n(bb)}Z`,
            col,
          ) +
          P(
            `M${n(r)} ${n(yy)}L${n(r + 9)} ${n(yy + h * 0.1)}L${n(r + 38)} ${n(bb)}H${n(r - 16)}L${n(r - 22)} ${n(yy + h * 0.1)}Z`,
            c.dark,
            'opacity=".55"',
          ) +
          [0.2, 0.45, 0.62]
            .map((q) => B(l + (r - l) * q, yy + h * 0.03, 4, h * 0.06 + q * 20, c.dark))
            .join('')
        );
      };
      g +=
        mesa(R.r(0.1, 0.22), 0.09, R.r(0.38, 0.44), c.mid) +
        mesa(R.r(0.78, 0.9), 0.07, R.r(0.33, 0.4), c.mid);
      const f1 = ridge(R, x, w, y + h * 0.62, h * 0.03, 1),
        f2 = ridge(R, x, w, y + h * 0.74, h * 0.04, 0),
        f3 = ridge(R, x, w, y + h * 0.9, h * 0.04, 0);
      g += layer(f1, c.far || c.light);
      let st = '';
      for (let i = 0; i < 9; i++)
        st += `M${n(at(R.r(0, 0.8)))} ${n(y + h * (0.64 + i * 0.012))}h${n(R.r(40, 160))}`;
      g += S(st, c.mid, 2);
      g += layer(f2, c.mid);
      const cactus = (t, s, f) => {
        const X = at(t),
          Y = f(t) + 8;
        return S(
          `M${n(X)} ${n(Y)}V${n(Y - s)}M${n(X)} ${n(Y - s * 0.35)}H${n(X - s * 0.24)}V${n(Y - s * 0.68)}M${n(X)} ${n(Y - s * 0.5)}H${n(X + s * 0.24)}V${n(Y - s * 0.86)}`,
          c.dark,
          s * 0.13,
          'stroke-linecap="round" stroke-linejoin="round"',
        );
      };
      g +=
        cactus(R.r(0.55, 0.62), h * 0.13, f2) +
        cactus(R.r(0.3, 0.38), h * 0.09, f2) +
        layer(f3, c.dark) +
        cactus(0.13, h * 0.34, f3) +
        cactus(0.88, h * 0.26, f3);
      if (o.guest)
        g += G(
          `translate(${n(at(0.5))} ${n(f3(0.5) + 6)}) scale(${n((h / 400) * 100) / 100})`,
          A.sitter(o.guest, c.guest || c.dark),
        );
    } else {
      const hz = y + h * 0.46;
      g +=
        O(sunx, hz - h * 0.06, w * 0.15, c.sun) +
        A.cloud(at(0.08), y + h * 0.2, w / 800, c.light) +
        A.cloud(at(0.74), y + h * 0.12, w / 850, c.light) +
        birdy(at(0.4), y + h * 0.13, 1.4, c.dark) +
        birdy(at(0.46), y + h * 0.18, 1, c.dark);
      const s = R.chance(0.5) ? 1 : -1,
        bx = s > 0 ? x : x + w;
      g += P(
        poly([
          [bx, hz + 4],
          [bx, hz - h * 0.2],
          [bx + s * w * 0.1, hz - h * 0.22],
          [bx + s * w * 0.17, hz - h * 0.1],
          [bx + s * w * 0.26, hz - h * 0.07],
          [bx + s * w * 0.33, hz + 4],
        ]),
        c.dark,
      );
      const lx = bx + s * w * 0.075,
        ly = hz - h * 0.215;
      g +=
        P(
          poly([
            [lx - 13, ly],
            [lx + 13, ly],
            [lx + 8, ly - h * 0.2],
            [lx - 8, ly - h * 0.2],
          ]),
          c.light,
          `stroke="${c.dark}" stroke-width="2.5"`,
        ) +
        B(lx - 11, ly - h * 0.13, 22, h * 0.035, c.dark) +
        B(lx - 11, ly - h * 0.045, 23, h * 0.03, c.dark) +
        B(lx - 10, ly - h * 0.235, 20, h * 0.035, c.dark) +
        P(
          poly([
            [lx - 12, ly - h * 0.235],
            [lx, ly - h * 0.27],
            [lx + 12, ly - h * 0.235],
          ]),
          c.dark,
        );
      g += B(x, hz, w, h, c.mid);
      let gl = '';
      for (let i = 0; i < 26; i++) {
        const t = i / 26,
          L = w * 0.16 * (1 - t * 0.3) * R.r(0.3, 1);
        gl += `M${n(sunx - L)} ${n(hz + 8 + t * h * 0.32)}h${n(2 * L)}`;
      }
      g += S(gl, c.sun, 3.4, 'stroke-linecap="round"');
      const wave = (yy, amp, len, col) => {
        let d = `M${x} ${n(yy)}`;
        for (let X = x; X < x + w + len; X += len)
          d += `q${n(len * 0.3)} ${n(-amp * 1.7)} ${n(len * 0.62)} ${n(-amp * 0.4)}q${n(-len * 0.12)} ${n(amp * 0.5)} ${n(len * 0.38)} ${n(amp * 0.4)}`;
        return P(d + `V${n(y + h + 5)}H${x}Z`, col);
      };
      const bxx = at(R.r(0.42, 0.62)),
        by = hz + h * 0.12,
        u = h / 400;
      g += G(
        `translate(${n(bxx)} ${n(by)}) scale(${n(u * 100) / 100})`,
        P('M-46 0H50L36 20H-34Z', c.dark) +
          P('M-2 -8V-104L-44 -8Z', c.light) +
          P('M4 -8V-116C40 -80 48 -40 50 -8Z', c.light) +
          S('M1 0V-118', c.dark, 3),
      );
      g +=
        wave(y + h * 0.74, 12, w / 9, c.far || c.light) +
        wave(y + h * 0.77, 14, w / 7.3, c.mid) +
        wave(y + h * 0.86, 18, w / 6, c.dark);
    }
    return g;
  };
  A.sitter = function (kind, col) {
    if (kind === 'cat')
      return P(
        'M-26 0C-34 -34 -20 -58 -12 -66L-15 -94L-4 -84H8L19 -94L17 -66C26 -54 36 -30 28 0ZM26 -4C50 0 58 -18 50 -34C46 -42 56 -46 59 -36C66 -12 52 10 24 4Z',
        col,
      );
    return '';
  };

  /* ---------- folk motifs, drawn in a cell from -50 to 50 ---------- */
  const petal = (r0, r1, w) =>
    `M0 ${-r0}C${w} ${-r0 - (r1 - r0) * 0.25} ${w * 0.9} ${-r0 - (r1 - r0) * 0.8} 0 ${-r1}C${-w * 0.9} ${-r0 - (r1 - r0) * 0.8} ${-w} ${-r0 - (r1 - r0) * 0.25} 0 ${-r0}Z`;
  const spin = (k, s, off) => {
    let g = '';
    for (let i = 0; i < k; i++) g += G(`rotate(${n((360 / k) * i + (off || 0))})`, s);
    return g;
  };
  const leaf = (x, y, L, a, f) =>
    G(
      `translate(${x} ${y}) rotate(${a})`,
      P(
        `M0 0C${n(L * 0.32)} ${n(-L * 0.3)} ${n(L * 0.26)} ${n(-L * 0.75)} 0 ${n(-L)}C${n(-L * 0.26)} ${n(-L * 0.75)} ${n(-L * 0.32)} ${n(-L * 0.3)} 0 0Z`,
        f,
      ),
    );
  A.motif = {
    daisy: (m, a, b) => spin(8, P(petal(13, 46, 13), m)) + O(0, 0, 11, a) + spin(8, O(0, -28, 2.6, b)),
    rosette: (m, a, b) =>
      O(0, 0, 45, m) + spin(8, P(petal(9, 40, 9), b)) + spin(8, P(petal(20, 34, 3.6), a)) + O(0, 0, 7, a),
    tulip: (m, a, b) =>
      S('M0 48V-4', m, 4.5) +
      leaf(0, 44, 38, -44, m) +
      leaf(0, 44, 38, 44, m) +
      P('M0 4C-26 4 -26 -22 -22 -46L-9 -28L0 -48L9 -28L22 -46C26 -22 26 4 0 4Z', m) +
      P('M0 -3C-9 -8 -9 -20 0 -32C9 -20 9 -8 0 -3Z', a) +
      O(-15, -20, 2.4, b) +
      O(15, -20, 2.4, b),
    tree: (m, a, b) =>
      S('M0 48V-20', m, 5) +
      [0, 1, 2, 3]
        .map((i) => leaf(0, 34 - i * 17, 32 - i * 4, 58, m) + leaf(0, 34 - i * 17, 32 - i * 4, -58, m))
        .join('') +
      leaf(0, -20, 28, 0, m) +
      [0, 1, 2].map((i) => O(-31 + i * 4, 12 - i * 17, 2.8, a) + O(31 - i * 4, 12 - i * 17, 2.8, a)).join(''),
    fir: (m, a, b) =>
      P('M0 -48L18 -20H9L27 6H14L34 34H5V48H-5V34H-34L-14 6H-27L-9 -20H-18Z', m) +
      [
        [0, -26],
        [-7, -4],
        [7, -4],
        [-14, 22],
        [0, 20],
        [14, 22],
      ]
        .map(([x, y], i) => O(x, y, 2.8, i % 2 ? a : b))
        .join(''),
    bird: (m, a, b) =>
      P('M-46 -8C-38 -30 -20 -32 -10 -18C4 2 22 0 46 -28C48 4 30 32 0 32C-22 32 -34 16 -34 0Z', m) +
      O(-26, -13, 3, b) +
      P('M-8 -2C6 14 20 10 30 0C28 16 12 24 -2 18C-10 14 -12 6 -8 -2Z', b) +
      [0, 1, 2].map((i) => O(4 + i * 7, 11 - i * 1.5, 2, m)).join('') +
      S('M-4 32V46M8 31V46', m, 3.4) +
      P('M-20 10a4 4 0 0 1 8 0Z', a),
    heart: (m, a, b) =>
      P('M0 42C-52 6 -44 -38 -18 -38C-6 -38 0 -28 0 -22C0 -28 6 -38 18 -38C44 -38 52 6 0 42Z', m) +
      P('M0 22C-26 2 -22 -20 -11 -20C-4 -20 0 -14 0 -10C0 -14 4 -20 11 -20C22 -20 26 2 0 22Z', b) +
      P(A.star(9, 4, 0.36), a),
    sun: (m, a, b) =>
      spin(12, P('M-5 -29L0 -48L5 -29Z', m)) + O(0, 0, 25, m) + O(0, 0, 17, b) + P(A.star(14, 8, 0.45), a),
    sprig: (m, a, b) =>
      S('M0 48C2 20 -2 0 0 -34', m, 3.6) +
      [0, 1, 2, 3]
        .map(
          (i) =>
            S(
              `M0 ${34 - i * 18}Q14 ${30 - i * 18} 20 ${16 - i * 18}M0 ${34 - i * 18}Q-14 ${30 - i * 18} -20 ${16 - i * 18}`,
              m,
              3,
            ) +
            O(21, 13 - i * 18, 5.6 - i * 0.5, i % 2 ? a : m) +
            O(-21, 13 - i * 18, 5.6 - i * 0.5, i % 2 ? m : a),
        )
        .join('') +
      O(0, -40, 6.5, a),
    star: (m, a, b) => P(A.star(47, 8, 0.42), m) + P(A.star(24, 8, 0.42), b) + O(0, 0, 5, a),
    moon: (m, a, b) =>
      P('M10 -46A46 46 0 1 0 10 46A52 52 0 0 1 10 -46Z', m) +
      P(A.star(13, 4, 0.36), a, 'transform="translate(22 -8)"') +
      O(28, 20, 3.4, m) +
      O(12, -26, 2.6, m),
    note: (m, a, b) =>
      P('M-14 -40L32 -48V22A15 12 -14 1 1 24 12V-27L-6 -21V32A15 12 -14 1 1 -14 22Z', m) +
      O(-24, 32, 4, a) +
      O(15, 22, 4, a),
    guitar: (m, a, b) =>
      B(-4, -46, 8, 50, m) +
      P('M-9 -49H9V-38H-9Z', m) +
      P('M0 -8C16 -8 18 2 14 10C24 16 26 46 0 46C-26 46 -24 16 -14 10C-18 2 -16 -8 0 -8Z', m) +
      O(0, 17, 7, b) +
      B(-9, 32, 18, 4, a) +
      S('M0 -36V32', a, 1.4),
    bowl: (m, a, b) =>
      P('M-44 0H44C44 26 24 38 14 40V45H-14V40C-24 38 -44 26 -44 0Z', m) +
      S(
        'M-16 -10C-24 -20 -8 -26 -16 -38M0 -10C-8 -22 8 -30 0 -44M16 -10C8 -20 24 -26 16 -38',
        m,
        4,
        'stroke-linecap="round"',
      ) +
      [-24, -12, 0, 12, 24]
        .map((x, i) => P(A.star(5, 4, 0.4), i % 2 ? b : a, `transform="translate(${x} 13)"`))
        .join(''),
    cat: (m, a, b) =>
      P(
        'M-24 -20L-26 -48L-10 -36H10L26 -48L24 -20C30 -4 14 4 14 4C30 14 32 34 28 46H-28C-32 34 -30 14 -14 4C-14 4 -30 -4 -24 -20Z',
        m,
      ) +
      P('M-16 -18Q-10 -26 -4 -18Q-10 -12 -16 -18ZM4 -18Q10 -26 16 -18Q10 -12 4 -18Z', b) +
      P('M-4 -9H4L0 -4Z', a) +
      O(0, 22, 4, a) +
      O(0, 34, 3, b),
    house: (m, a, b) =>
      P('M-38 -8L0 -44L38 -8H30V44H-30V-8Z', m) +
      P('M-8 44V22A8 8 0 0 1 8 22V44Z', b) +
      B(-22, 2, 11, 12, b) +
      B(11, 2, 11, 12, b) +
      P('M0 -26C-9 -34 -14 -20 0 -10C14 -20 9 -34 0 -26Z', a),
    book: (m, a, b) =>
      P(
        'M0 -22C-14 -32 -32 -32 -46 -26V30C-32 24 -14 24 0 34C14 24 32 24 46 30V-26C32 -32 14 -32 0 -22Z',
        m,
      ) +
      S('M0 -18V28', b, 3) +
      S('M-36 -14Q-22 -18 -10 -11M-36 -2Q-22 -6 -10 1M-36 10Q-22 6 -10 13', b, 3) +
      P(A.star(14, 8, 0.45), a, 'transform="translate(23 0)"'),
    dot: (m, a, b) => O(0, 0, 24, m) + spin(8, P(petal(3, 20, 5), b)),
    diamond: (m, a, b) =>
      P('M0 -46L24 0L0 46L-24 0Z', m) + P('M0 -26L13 0L0 26L-13 0Z', b) + P(A.star(9, 4, 0.36), a),
  };
  const topicMotif = {
    music: ['note', 'guitar', 'note'],
    food: ['bowl', 'bowl', 'heart'],
    library: ['book', 'house', 'book'],
    garden: ['tulip', 'sprig', 'daisy'],
    cat: ['cat', 'cat', 'heart'],
    any: ['heart', 'house', 'sun'],
  };
  A.motifsFor = (topic, R) => {
    let t = topicMotif[topic.find((q) => topicMotif[q])] || topicMotif.any;
    if (R.free)
      t = R.pick([
        t,
        topicMotif.any,
        ['bird', 'tulip', 'bird'],
        ['house', 'tree', 'house'],
        ['sun', 'moon', 'star'],
        ['daisy', 'rosette', 'sprig'],
      ]);
    const rest = R.shuffle([
      'daisy',
      'rosette',
      'tulip',
      'tree',
      'fir',
      'bird',
      'sun',
      'sprig',
      'star',
      'moon',
      'diamond',
    ]);
    return { lead: t, rest };
  };

  /* ---------- cut-out objects. c: {base, shade, light, accent}. Roughly 400 tall, centred. ---------- */
  const shaded = (d, base, dot, box, fn, cell) =>
    P(d, base) + A.clip(d, A.dots(box, cell || 9, 0.5, fn, dot));
  const side = (x) => Math.max(0, x * 1.25 - 0.35),
    curve = (x) => Math.max(0, Math.pow(Math.abs(x - 0.38) * 1.55, 1.7));
  A.object = {
    mic: (c) => {
      const head =
        'M-82 -60C-82 -150 -56 -190 0 -190C56 -190 82 -150 82 -60V22C82 52 60 66 0 66C-60 66 -82 52 -82 22Z';
      let ribs = '';
      for (let i = -3; i <= 3; i++)
        ribs += `M${i * 20 - 5} ${-168 + Math.abs(i) * Math.abs(i) * 7}h10V${40 - Math.abs(i) * 3}h-10Z`;
      return (
        P('M-14 90H14V210H-14Z', c.shade) +
        P('M-34 56H34L26 104H-26Z', c.shade) +
        O(0, 82, 11, c.light) +
        shaded(head, c.base, c.shade, [-82, -190, 164, 256], (x) => curve(x)) +
        P(ribs, c.shade) +
        shaded('M-88 -74H88V-36H-88Z', c.light, c.shade, [-88, -74, 176, 38], (x) => side(x) * 0.8) +
        P('M-88 -6H88V8H-88Z', c.light) +
        P('M-22 -72H22V-38H-22Z', c.accent) +
        S(head, c.shade, 6) +
        S('M-88 -74H88V-36H-88Z', c.shade, 5)
      );
    },
    record: (c) => {
      let g = shaded(
        cd(0, 0, 200),
        c.shade,
        c.base,
        [-200, -200, 400, 400],
        (x, y) => {
          const a = Math.atan2(y - 0.5, x - 0.5);
          return Math.pow(Math.max(0, Math.cos(2 * a + 1.2)), 5) * 0.55;
        },
        8,
      );
      for (let r = 86; r < 196; r += 11)
        g += `<circle r="${r}" fill="none" stroke="${c.base}" stroke-width="${r % 3 ? 1 : 2}" opacity=".55"/>`;
      return (
        g +
        O(0, 0, 70, c.accent) +
        `<circle r="56" fill="none" stroke="${c.light}" stroke-width="3"/>` +
        P(A.star(30, 8, 0.45), c.light) +
        O(0, 0, 8, c.shade)
      );
    },
    cassette: (c) => {
      const shell = 'M-196 -124H196V124H-196Z',
        reel = (x) =>
          O(x, 0, 31, c.base) +
          `<circle cx="${x}" cy="0" r="31" fill="none" stroke="${c.shade}" stroke-width="6"/>` +
          G(`translate(${x} 0)`, spin(6, B(-3.5, -31, 7, 13, c.shade)));
      return (
        shaded(shell, c.base, c.shade, [-196, -124, 392, 248], (x, y) => side(x * 0.55 + y * 0.6)) +
        S(shell, c.shade, 7, 'stroke-linejoin="round"') +
        B(-166, -98, 332, 150, c.light, 10) +
        `<rect x="-166" y="-98" width="332" height="150" rx="10" fill="none" stroke="${c.shade}" stroke-width="5"/>` +
        B(-164, -42, 328, 14, c.accent) +
        B(-164, -28, 328, 8, c.shade) +
        S('M-140 -72H110', c.shade, 4) +
        `<rect x="-104" y="-42" width="208" height="84" rx="42" fill="${c.shade}"/>` +
        reel(-62) +
        reel(62) +
        B(-22, -20, 44, 40, c.accent) +
        P('M-118 124L-98 74H98L118 124Z', c.accent) +
        S('M-118 124L-98 74H98L118 124', c.shade, 6) +
        O(-62, 104, 7, c.shade) +
        O(62, 104, 7, c.shade) +
        O(-20, 98, 6, c.shade) +
        O(20, 98, 6, c.shade) +
        [
          [-180, -108],
          [180, -108],
          [-180, 108],
          [180, 108],
        ]
          .map(([x, y]) => O(x, y, 5, c.shade))
          .join('')
      );
    },
    trumpet: (c) => {
      const bell = 'M40 -34C110 -34 150 -58 196 -108V72C150 22 110 6 40 6Z';
      return G(
        'rotate(-16)',
        `<rect x="-120" y="-20" width="190" height="86" rx="43" fill="none" stroke="${c.shade}" stroke-width="30"/><rect x="-120" y="-20" width="190" height="86" rx="43" fill="none" stroke="${c.accent}" stroke-width="20"/>` +
          S('M-216 -20H60', c.shade, 30) +
          S('M-214 -20H60', c.accent, 20) +
          shaded(bell, c.accent, c.shade, [40, -108, 156, 180], (x, y) => side(y) + (x > 0.85 ? 0.3 : 0)) +
          S(bell, c.shade, 6) +
          `<ellipse cx="196" cy="-18" rx="20" ry="90" fill="${c.shade}"/><ellipse cx="200" cy="-18" rx="11" ry="74" fill="${c.base}"/>` +
          [0, 1, 2]
            .map(
              (i) =>
                B(-66 + i * 38, -66, 28, 146, c.light, 5) +
                `<rect x="${-66 + i * 38}" y="-66" width="28" height="146" rx="5" fill="none" stroke="${c.shade}" stroke-width="5"/>` +
                B(-56 + i * 38, -94, 8, 28, c.shade) +
                B(-66 + i * 38, -104, 28, 12, c.shade, 5) +
                B(-66 + i * 38, 10, 28, 8, c.shade),
            )
            .join('') +
          P('M-216 -34L-240 -40V0L-216 -6Z', c.shade),
      );
    },
    bowl: (c) => {
      const b = 'M-190 0H190C190 110 110 160 60 168V186H-60V168C-110 160 -190 110 -190 0Z';
      return (
        S(
          'M-70 -70C-110 -110 -40 -140 -76 -200M0 -76C-40 -124 36 -156 0 -226M70 -70C30 -110 104 -140 70 -200',
          c.light,
          17,
          'stroke-linecap="round"',
        ) +
        G('rotate(38 100 -20)', B(92, -210, 17, 200, c.shade, 8)) +
        `<ellipse cx="0" cy="0" rx="190" ry="44" fill="${c.shade}"/><ellipse cx="0" cy="4" rx="168" ry="33" fill="${c.accent}"/>` +
        [
          [-90, 4],
          [-40, 16],
          [20, -4],
          [66, 14],
          [110, 0],
          [-20, -10],
        ]
          .map(
            ([x, y], i) =>
              `<ellipse cx="${x}" cy="${y}" rx="${14 - (i % 3) * 3}" ry="6" fill="${i % 2 ? c.light : c.shade}"/>`,
          )
          .join('') +
        shaded(
          b.replace('M-190 0H190', 'M-190 0A190 44 0 0 0 190 0'),
          c.base,
          c.shade,
          [-190, 0, 380, 186],
          (x, y) => curve(x) + y * 0.12,
        ) +
        P('M-178 52C-150 76 150 76 178 52L170 78C140 100 -140 100 -170 78Z', c.accent) +
        S(b.replace('M-190 0H190', 'M-190 0A190 44 0 0 0 190 0'), c.shade, 6)
      );
    },
    building: (c) => {
      let g =
        shaded(
          'M-200 -86L0 -190L200 -86V-62H-200Z',
          c.base,
          c.shade,
          [-200, -190, 400, 128],
          (x, y) => side(x) * 0.8,
        ) +
        S('M-200 -86L0 -190L200 -86V-62H-200Z', c.shade, 6) +
        P('M-120 -92L0 -156L120 -92Z', c.accent) +
        O(0, -112, 14, c.light) +
        B(-178, -60, 356, 190, c.shade);
      for (let i = 0; i < 6; i++) {
        const x = -174 + i * 62.4;
        if (i === 2) g += B(x + 38, -30, 26, 160, c.accent);
        g +=
          shaded(`M${x} -46h36v164h-36Z`, c.base, c.shade, [x, -46, 36, 164], (q) => side(q), 7) +
          B(x - 6, -60, 48, 14, c.light) +
          B(x - 6, 116, 48, 14, c.light);
      }
      return (
        g +
        [0, 1, 2]
          .map(
            (i) =>
              B(-196 - i * 14, 130 + i * 20, 392 + i * 28, 20, i % 2 ? c.light : c.base) +
              S(`M${-196 - i * 14} ${130 + i * 20}h${392 + i * 28}`, c.shade, 4),
          )
          .join('')
      );
    },
    megaphone: (c) => {
      const cone = 'M-110 -34L130 -130V130L-110 34Z';
      return G(
        'rotate(-14)',
        P('M-84 30H-34L-14 138H-62Z', c.shade) +
          shaded(cone, c.accent, c.shade, [-110, -130, 240, 260], (x, y) => side(y)) +
          S(cone, c.shade, 6) +
          `<ellipse cx="132" cy="0" rx="34" ry="132" fill="${c.shade}"/><ellipse cx="138" cy="0" rx="22" ry="108" fill="${c.base}"/>` +
          O(136, 0, 26, c.shade) +
          shaded('M-176 -44H-108V44H-176Z', c.light, c.shade, [-176, -44, 68, 88], (x, y) => side(y)) +
          S('M-176 -44H-108V44H-176Z', c.shade, 6) +
          S('M190 -84L236 -112M200 0H254M190 84L236 112', c.light, 14, 'stroke-linecap="round"'),
      );
    },
    flower: (c) => {
      let g =
        S('M0 40C10 110 -8 160 0 220', c.shade, 16) +
        G(
          'translate(2 176) rotate(56)',
          shaded(
            'M0 0C44 -30 40 -100 0 -140C-40 -100 -44 -30 0 0Z',
            c.light,
            c.shade,
            [-44, -140, 88, 140],
            (x) => side(x),
          ),
        ) +
        G(
          'translate(-2 196) rotate(-58)',
          shaded(
            'M0 0C44 -30 40 -100 0 -140C-40 -100 -44 -30 0 0Z',
            c.light,
            c.shade,
            [-44, -140, 88, 140],
            (x) => side(x),
          ),
        );
      const pe = 'M0 -40C52 -70 48 -160 0 -196C-48 -160 -52 -70 0 -40Z';
      g += G(
        'translate(0 -44)',
        spin(9, G('scale(.92)', P(pe, c.shade)), 20) +
          spin(
            9,
            shaded(pe, c.accent, c.shade, [-46, -196, 92, 156], (x, y) => y * y * 0.75, 10) +
              S('M0 -70V-150', c.shade, 3),
          ) +
          shaded(
            cd(0, 0, 56),
            c.shade,
            c.base,
            [-56, -56, 112, 112],
            (x, y) => Math.max(0, 0.6 - Math.hypot(x - 0.35, y - 0.35)),
            9,
          ),
      );
      return g;
    },
    /* a sitting cat from plain shapes: arches for the body, a striped tail, and sleepy eyes */
    cat: (c) => {
      const body = 'M-118 210V120A118 118 0 0 1 118 120V210Z',
        head = 'M-92 -164L-34 -136H34L92 -164V-58A92 92 0 0 1 -92 -58Z',
        tail = 'M118 182H150A44 44 0 0 0 194 138V40';
      let arches = '';
      for (let r = 92; r > 10; r -= 32) arches += `M${-r} 214V120A${r} ${r} 0 0 1 ${r} 120V214`;
      return (
        S(tail, c.shade, 48, 'stroke-linecap="round"') +
        S(tail, c.accent, 34, 'stroke-linecap="round"') +
        S('M177 112H211M177 80H211M177 48H211', c.shade, 12) +
        shaded(body, c.accent, c.shade, [-118, 2, 236, 208], (x, y) => curve(x)) +
        S(arches, c.shade, 11) +
        S(body, c.shade, 7, 'stroke-linejoin="round"') +
        shaded(head, c.base, c.shade, [-92, -164, 184, 200], (x, y) => curve(x) * 0.8) +
        S(head, c.shade, 7, 'stroke-linejoin="round"') +
        P('M-62 -62A24 24 0 0 0 -14 -62ZM62 -62A24 24 0 0 1 14 -62Z', c.shade) +
        P('M-12 -22H12L0 -8Z', c.shade)
      );
    },
    eye: (c) => {
      const e = 'M-200 0C-120 -120 120 -120 200 0C120 120 -120 120 -200 0Z';
      let l = '';
      for (let i = -4; i <= 4; i++) {
        const x = i * 40,
          y = -88 + Math.abs(i) * Math.abs(i) * 4.4;
        l += `M${x} ${y}L${x * 1.35} ${y - 62 + Math.abs(i) * 5}`;
      }
      return (
        S(l, c.shade, 14, 'stroke-linecap="round"') +
        shaded(e, c.base, c.shade, [-200, -92, 400, 184], (x, y) => Math.max(0, 0.42 - y)) +
        A.clip(
          e,
          O(0, 0, 88, c.shade) +
            shaded(
              cd(0, 0, 78),
              c.accent,
              c.shade,
              [-78, -78, 156, 156],
              (x, y) => Math.hypot(x - 0.5, y - 0.5) * 0.9,
              8,
            ) +
            O(0, 0, 36, c.shade) +
            O(-22, -26, 14, c.light),
        ) +
        S(e, c.shade, 9)
      );
    },
  };
  /* ---------- discs: things seen straight on, built from rings and a halftone sheen. Radius 200. ---------- */
  const sheen = (k, turn) => (x, y) =>
    Math.pow(Math.max(0, Math.cos(2 * Math.atan2(y - 0.5, x - 0.5) + (turn === undefined ? 1.2 : turn))), 5) *
    (k || 0.55);
  const ring = (r, col, w, x) =>
    `<circle r="${n(r)}" fill="none" stroke="${col}" stroke-width="${n(w)}"${x ? ' ' + x : ''}/>`;
  const disc = (r, base, dot, fn, cell) =>
    shaded(cd(0, 0, r), base, dot, [-r, -r, 2 * r, 2 * r], fn, cell || 8);
  A.disc = {
    record: A.object.record,
    rosette: (c) => {
      let st = '',
        fr = '';
      for (let i = 0; i < 6; i++) st += `M${-35 + i * 14} -760V760`;
      for (let i = 0; i < 12; i++) fr += `M-48 ${-130 - i * 38 - i * i * 1.5}H48`;
      return (
        disc(560, c.accent, c.shade, (x, y) => Math.max(0, Math.hypot(x - 0.46, y - 0.44) * 2.3 - 0.4), 15) +
        O(0, 0, 172, c.shade) +
        ring(152, c.light, 24) +
        ring(152, c.accent, 24, 'stroke-dasharray="13.26 13.26"') +
        ring(128, c.base, 3) +
        ring(118, c.base, 3) +
        O(0, 0, 104, c.shade) +
        P('M-50 -760H50V-88H-50Z', c.shade) +
        S(fr, c.base, 4) +
        O(0, -190, 7, c.light) +
        O(0, -278, 7, c.light) +
        S(st, c.light, 2.6)
      );
    },
    reel: (c) => {
      let holes = '';
      for (let i = 0; i < 3; i++) {
        const [x, y] = pt(104, -1.571 + (i * 6.283) / 3);
        holes += cd(x, y, 54);
      }
      return (
        disc(200, c.base, c.shade, sheen(0.6, 2.6)) +
        ring(196, c.shade, 8) +
        ring(178, c.shade, 2.4) +
        P(holes, c.shade) +
        spin(
          3,
          G('translate(0 -104)', ring(44, c.accent, 3) + ring(34, c.accent, 3) + ring(24, c.accent, 3)),
        ) +
        spin(3, O(0, 168, 6, c.shade)) +
        O(0, 0, 40, c.accent) +
        ring(40, c.shade, 6) +
        P(A.star(24, 6, 0.55), c.light) +
        O(0, 0, 7, c.shade)
      );
    },
    bowl: (c) => {
      let peas = '';
      [
        [-62, -46, 0],
        [36, -72, 1],
        [74, 14, 0],
        [-20, 52, 1],
        [-86, 30, 1],
        [10, -8, 0],
      ].forEach(([x, y, k]) => {
        peas += G(
          `translate(${x} ${y})`,
          k
            ? O(0, 0, 21, c.light) + ring(21, c.shade, 4) + P(A.star(13, 6, 0.5), c.shade)
            : O(0, 0, 24, c.base) + ring(24, c.shade, 4) + ring(13, c.shade, 3),
        );
      });
      return (
        disc(200, c.base, c.shade, sheen(0.5, 0.6)) +
        ring(196, c.shade, 7) +
        spin(24, P(A.star(8, 4, 0.4), c.shade, 'transform="translate(0 -174)"')) +
        O(0, 0, 154, c.shade) +
        disc(142, c.accent, c.shade, (x, y) => Math.max(0, Math.hypot(x - 0.4, y - 0.38) * 1.5 - 0.42)) +
        S(
          'M-108 -20Q-70 -92 6 -112M40 104Q96 78 112 22M-52 96Q-16 116 18 106',
          c.light,
          6,
          'stroke-linecap="round"',
        ) +
        peas +
        [
          [52, 62, 30],
          [-34, -92, -40],
          [98, -46, 80],
        ]
          .map(([x, y, a]) => leaf(x, y, 34, a, c.shade))
          .join('')
      );
    },
    shelf: (c) => {
      const R = SZ.rng('shelf'),
        cols = [c.accent, c.base, c.light, c.accent, c.base];
      let g = '',
        k = 0;
      [-68, 62, 192].forEach((y) => {
        let x = -204;
        while (x < 204) {
          const w = R.pick([20, 26, 32, 40]),
            h = R.r(82, 114),
            f = cols[k++ % 5],
            tip = R.chance(0.12);
          let b = B(0, -h, w, h, f);
          b += R.chance(0.5)
            ? B(0, -h + 12, w, 5, c.shade) + B(0, -h + 21, w, 3, c.shade) + B(0, -20, w, 5, c.shade)
            : w > 24
              ? O(w / 2, -h * 0.62, w * 0.24, c.shade) + B(0, -14, w, 4, c.shade)
              : B(w / 2 - 2, -h + 16, 4, h * 0.5, c.shade);
          b +=
            A.dots([w * 0.55, -h, w * 0.45, h], 6, 0.5, (q) => q * 0.7, c.shade) +
            `<rect y="${n(-h)}" width="${w}" height="${n(h)}" fill="none" stroke="${c.shade}" stroke-width="4"/>`;
          g += G(`translate(${x + (tip ? 14 : 0)} ${y})${tip ? ' rotate(9)' : ''}`, b);
          x += w + (tip ? 32 : 0);
        }
        g += B(-204, y, 408, 14, c.shade);
      });
      return (
        O(0, 0, 200, C.mix(c.shade, c.base, 0.14)) +
        A.clip(cd(0, 0, 186), g) +
        ring(191, c.shade, 18) +
        ring(191, c.light, 3)
      );
    },
    sunflower: (c) => {
      const pe = 'M0 -96C32 -120 30 -172 0 -200C-30 -172 -32 -120 0 -96Z';
      let seeds = '';
      for (let i = 3; i < 330; i++) {
        const r = 5.7 * Math.sqrt(i),
          a = i * 2.39996;
        seeds += cd(r * Math.cos(a), r * Math.sin(a), 1.3 + r * 0.019);
      }
      return (
        spin(16, P(pe, c.shade) + G('translate(0 -8) scale(.8 .97)', P(pe, c.light)), 11.25) +
        spin(
          16,
          P(pe, c.shade) +
            G(
              'translate(0 -9) scale(.8 .94)',
              shaded(pe, c.accent, c.shade, [-32, -200, 64, 104], (x, y) => y * y * 0.8, 7),
            ),
        ) +
        O(0, 0, 113, c.shade) +
        P(seeds, c.base)
      );
    },
    /* a head and two ears, filled with rings that spread from each eye and meet down the middle */
    cat: (c) => {
      const head =
        'M-186 -196L-78 -158Q0 -178 78 -158L186 -196L180 6C180 112 100 184 0 184C-100 184 -180 112 -180 6Z';
      const side = (k, col) => {
        const half = `M0 -220H${k * 220}V220H0Z`;
        let rings = '';
        for (let r = 76; r < 310; r += 32) rings += ring(r, c.shade, 15);
        return P(half, col) + A.clip(half, G(`translate(${k * 80} -14)`, rings));
      };
      const eye = (x) =>
        G(
          `translate(${x} -14)`,
          O(0, 0, 50, c.shade) + O(0, 0, 37, c.light) + P('M0 -37Q42 0 0 37Q-42 0 0 -37Z', c.shade),
        );
      return (
        A.clip(head, side(-1, c.accent) + side(1, c.base)) +
        S(head, c.shade, 11, 'stroke-linejoin="round"') +
        eye(-80) +
        eye(80)
      );
    },
    iris: (c) => {
      let f = '';
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * 6.283,
          [x, y] = pt(74 + (i % 3) * 9, a),
          [u, v] = pt(i % 2 ? 150 : 136, a + 0.03);
        f += `M${n(x)} ${n(y)}L${n(u)} ${n(v)}`;
      }
      return (
        disc(200, c.base, c.shade, (x, y) => Math.max(0, Math.hypot(x - 0.42, y - 0.42) * 1.7 - 0.55)) +
        ring(196, c.shade, 7) +
        O(0, 0, 164, c.shade) +
        disc(154, c.accent, c.shade, sheen(0.5, 1.9)) +
        S(f, c.shade, 3.4, 'stroke-linecap="round"') +
        O(0, 0, 70, c.shade) +
        O(-30, -34, 20, c.light) +
        O(26, 30, 8, c.light)
      );
    },
  };
  const topicDisc = {
    music: ['ripple', 'rosette', 'record', 'reel'],
    jazz: ['reel', 'record', 'sway'],
    food: ['bowl'],
    library: ['shelf', 'turned'],
    garden: ['sunflower'],
    cat: ['cat'],
    any: ['iris', 'sunflower', 'swell'],
  };
  /* once someone asks for other graphics, abstract drawings that suit any message join the ones picked for the topic */
  const suited = (map, topics, R, more) => {
    const own = map[topics.find((t) => map[t])] || map.any;
    return R.pick(R.free ? [...new Set([...own, ...more])] : own);
  };
  A.discFor = (topics, R) =>
    suited(topicDisc, topics, R, ['iris', 'sunflower', 'swell', 'ripple', 'sway', 'turned', 'gather']);

  const topicObject = {
    music: ['mic', 'cassette', 'record', 'trumpet'],
    jazz: ['trumpet', 'record', 'mic'],
    food: ['bowl'],
    library: ['building', 'megaphone'],
    garden: ['flower'],
    cat: ['cat'],
    any: ['megaphone', 'eye', 'flower'],
  };
  /* visual centre and size of each object, so they all sit the same way in a box */
  const fit = {
    mic: [0, 10, 1],
    record: [0, 0, 0.98],
    cassette: [0, 0, 0.98],
    trumpet: [-14, 0, 0.94],
    bowl: [0, -20, 0.95],
    building: [0, 0, 0.92],
    megaphone: [24, 0, 1.05],
    flower: [0, -8, 0.9],
    cat: [20, 22, 1],
    eye: [0, -14, 1.05],
  };
  A.setObject = (kind, pal, x, y, s, rot) => {
    const [dx, dy, k] = fit[kind];
    return G(
      `translate(${n(x)} ${n(y)}) scale(${n(s * k * 100) / 100}) rotate(${n(rot)}) translate(${-dx} ${-dy})`,
      A.object[kind](pal),
    );
  };
  A.objectFor = (topics, R) => suited(topicObject, topics, R, ['eye', 'flower', 'megaphone']);

  /* what the page calls each drawing */
  const called = {
    ripple: 'Meeting rings',
    simmer: 'Rising circles',
    swell: 'Swelling ball',
    sway: 'Swinging rings',
    pluck: 'Plucked lines',
    gather: 'Overlapping leaves',
    turned: 'Turned shape',
    stack: 'Stacked shapes',
    door: 'Open door',
    rosette: 'Guitar rosette',
    reel: 'Tape reel',
    bowl: 'Bowl',
    shelf: 'Bookshelf',
    sunflower: 'Sunflower',
    cat: 'Cat',
    iris: 'Eye',
    eye: 'Eye',
    mic: 'Microphone',
    cassette: 'Cassette',
    record: 'Record',
    trumpet: 'Trumpet',
    building: 'Building',
    megaphone: 'Megaphone',
    flower: 'Flower',
  };
  A.artName = (k) => called[k] || k[0].toUpperCase() + k.slice(1);
  A.plural = (k) =>
    ({ daisy: 'Daisies', bowl: 'Bowls', cat: 'Cats', tulip: 'Tulips' })[k] ||
    k[0].toUpperCase() + k.slice(1) + 's';
  A.viewName = (k) =>
    ({ sea: 'Sea', camp: 'Campsite', tropics: 'Palm trees' })[k] || k[0].toUpperCase() + k.slice(1);
})();
