/* Archway's pictures, second pass: few shapes, all flat, everything square to the viewer, evenly spaced. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    n = SZ.n,
    { P, S, O, B, G } = A;
  const pl = (a) => 'M' + a.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z',
    RD = 'stroke-linecap="round" stroke-linejoin="round"';
  /* a plain tree of three stacked triangles */
  const fir = (x, y, h) => {
    let d = '';
    for (const [a, b, w] of [
      [1, 0.56, 0.17],
      [0.76, 0.3, 0.23],
      [0.5, 0.08, 0.29],
    ])
      d += `M${n(x)} ${n(y - h * a)}L${n(x + h * w)} ${n(y - h * b)}H${n(x - h * w)}Z`;
    return d + `M${n(x - h * 0.035)} ${n(y - h * 0.1)}h${n(h * 0.07)}V${n(y)}h${n(-h * 0.07)}Z`;
  };
  const cloud = (x, y, s, f) =>
    P(
      `M${n(x)} ${n(y)}a${n(15 * s)} ${n(15 * s)} 0 0 1 ${n(4 * s)} ${n(-29 * s)}a${n(26 * s)} ${n(26 * s)} 0 0 1 ${n(48 * s)} ${n(-8 * s)}a${n(19 * s)} ${n(19 * s)} 0 0 1 ${n(30 * s)} ${n(8 * s)}a${n(14.5 * s)} ${n(14.5 * s)} 0 0 1 ${n(2 * s)} ${n(29 * s)}Z`,
      f,
    );
  const peak = (cx, base, top, half, f, snow, shade) => {
    const h = base - top,
      k = 0.3,
      a = [cx - half * k, top + h * k],
      b = [cx + half * k, top + h * k];
    return (
      P(
        pl([
          [cx - half, base],
          [cx, top],
          [cx + half, base],
        ]),
        f,
      ) +
      (shade
        ? P(
            pl([
              [cx, top],
              [cx + half, base],
              [cx + half * 0.12, base],
              [cx - half * 0.06, top + h * 0.5],
            ]),
            shade,
          )
        : '') +
      (snow
        ? P(
            pl([
              a,
              [cx, top],
              b,
              [cx + half * 0.15, top + h * 0.24],
              [cx + half * 0.04, top + h * 0.36],
              [cx - half * 0.12, top + h * 0.25],
            ]),
            snow,
          )
        : '')
    );
  };
  const V = {};
  const hillF =
    (v, y0, amp, ph = 0, f = 1) =>
    (t) =>
      v.y + v.h * (y0 - amp * Math.sin(Math.PI * (t * f + ph)));
  const firs = (v, l, f, col) => P(l.map(([t, k]) => fir(v.at(t), f(t) + v.h * 0.03, v.h * k)).join(''), col);
  const EDGE = [
    [0.02, 0.46],
    [0.1, 0.34],
    [0.17, 0.24],
    [0.98, 0.42],
    [0.9, 0.3],
    [0.835, 0.2],
  ];
  const boat = (x, y, s, hull, sail, flag) =>
    G(
      `translate(${n(x)} ${n(y)}) scale(${n(s)})`,
      P('M-4 -14V-112L-56 -14Z', sail) +
        P('M5 -14V-126L60 -14Z', sail) +
        P('M-68 -6H72L52 26H-46Z', hull) +
        P('M-1 -148L26 -139L-1 -130Z', flag) +
        S('M0 -6V-146', hull, 4),
    );

  V.village = (v) => {
    const { x, y, w, h, c, at, layer, q } = v;
    let g = O(at(0.8), y + h * 0.2, q * 62, c.sun) + cloud(at(0.1), y + h * 0.2, q * 1.3, c.light);
    const f1 = hillF(v, 0.62, 0.08),
      f3 = hillF(v, 0.96, 0.07);
    g += peak(at(0.46), y + h * 0.66, y + h * 0.06, w * 0.46, c.far, c.light) + layer(f1, c.mid);
    const base = y + h * 0.84,
      hw = Math.min(w * 0.125, h * 0.17),
      gp = hw * 0.22,
      row = ['a', 'b', 'c', 'b', 'a'],
      tot = 5 * hw + 4 * gp;
    let X = x + w / 2 - tot / 2;
    row.forEach((k) => {
      const win = (a, b) => B(X + hw * a, base - b, hw * 0.17, hw * 0.24, c.dark);
      if (k === 'c') {
        const cw = hw * 0.7,
          X0 = X + hw * 0.15,
          H = hw * 1.75;
        g +=
          B(X0, base - H, cw, H, c.light) +
          P(
            pl([
              [X0 - hw * 0.07, base - H],
              [X0 + cw / 2, base - H - hw * 1.15],
              [X0 + cw + hw * 0.07, base - H],
            ]),
            c.acc,
          ) +
          O(X0 + cw / 2, base - H * 0.76, hw * 0.14, c.dark) +
          P(
            `M${n(X0 + cw * 0.3)} ${n(base)}v${n(-hw * 0.4)}a${n(cw * 0.2)} ${n(cw * 0.2)} 0 0 1 ${n(cw * 0.4)} 0V${n(base)}Z`,
            c.dark,
          );
      } else {
        const H = hw * (k === 'a' ? 0.72 : 0.96),
          wall = k === 'a' ? c.light : c.wall;
        g +=
          B(X, base - H, hw, H, wall) +
          P(
            pl([
              [X - hw * 0.09, base - H],
              [X + hw / 2, base - H - hw * 0.6],
              [X + hw * 1.09, base - H],
            ]),
            k === 'a' ? c.acc : c.dark,
          ) +
          win(0.18, H * 0.82) +
          win(0.65, H * 0.82) +
          B(X + hw * 0.4, base - hw * 0.38, hw * 0.2, hw * 0.38, c.dark);
      }
      X += hw + gp;
    });
    g += B(x, base - 1, w, h, c.land) + layer(f3, c.dark);
    return g + firs(v, EDGE, f3, c.dark);
  };
  /* the same village as a folk painting: pattern first, perfectly balanced */
  V.folkvillage = (v) => {
    const { x, y, w, h, c, at, q } = v,
      cx = x + w / 2;
    let g = '';
    const s = Math.min(w / 900, h / 560),
      Y0 = y + h - 118 * s;
    /* petalled sun */
    let d = '';
    for (let i = 0; i < 16; i++)
      d += P('M-9 -58Q0 -92 9 -58Z', i % 2 ? c.sun : c.acc, `transform="rotate(${i * 22.5})"`);
    g += G(
      `translate(${n(cx)} ${n(y + h * 0.17)}) scale(${n(s * 1.05)})`,
      d +
        O(0, 0, 50, c.sun) +
        [0, 45, 90, 135, 180, 225, 270, 315]
          .map((a) => P('M0 -10C10 -20 9 -34 0 -42C-9 -34 -10 -20 0 -10Z', c.acc, `transform="rotate(${a})"`))
          .join('') +
        O(0, 0, 7, c.light),
    );
    const bird = (sx) =>
      G(
        `translate(${n(cx + sx * 190 * s)} ${n(y + h * 0.17)}) scale(${n(-sx * s * 1.0)} ${n(s)})`,
        P('M52 -14C38 -32 18 -26 10 -12C-4 0 -28 0 -52 -20C-54 6 -36 30 -2 30C30 30 42 10 40 -6Z', c.light) +
          P('M-18 2C-6 -4 14 -2 20 8C10 20 -8 20 -18 2Z', c.acc) +
          O(32, -12, 3.6, c.dark),
      );
    g += bird(-1) + bird(1);
    const heart = (X, Y, k, f) =>
      P(
        'M0 12C-22 -4 -18 -20 -8 -20C-3 -20 0 -16 0 -12C0 -16 3 -20 8 -20C18 -20 22 -4 0 12Z',
        f,
        `transform="translate(${n(X)} ${n(Y)}) scale(${n(k)})"`,
      );
    const house = (X, W0, H, wall, roof, trim, door) => {
      const top = -H,
        rh = W0 * 0.62;
      let o =
        B(-W0 / 2, top, W0, H, wall) +
        P(`M${-W0 / 2 - 8} ${top + 2}L0 ${n(top - rh)}L${W0 / 2 + 8} ${top + 2}Z`, roof);
      let sc = '';
      const k = Math.round(W0 / 18),
        st = (W0 + 16) / k;
      for (let i = 0; i < k; i++)
        sc += `M${n(-W0 / 2 - 8 + i * st)} ${top}a${n(st / 2)} ${n(st / 2)} 0 0 0 ${n(st)} 0Z`;
      o += P(sc, roof) + heart(0, top - rh * 0.3, 1.15, trim);
      const wd = W0 * 0.2;
      for (let r = 0; r < Math.floor((H - 78) / 52); r++)
        for (const e of [-1, 1])
          o += `<rect x="${n(e * W0 * 0.24 - wd / 2)}" y="${n(top + 26 + r * 52)}" width="${n(wd)}" height="30" rx="${n(wd / 2)}" fill="${trim}"/>`;
      o +=
        P(`M${-W0 * 0.14} 0v-34a${n(W0 * 0.14)} ${n(W0 * 0.14)} 0 0 1 ${n(W0 * 0.28)} 0V0Z`, door) +
        O(W0 * 0.07, -24, 2.6, trim);
      return G(`translate(${n(X)} ${n(Y0)}) scale(${n(s)})`, o);
    };
    const tree = (X, k, f) =>
      G(
        `translate(${n(X)} ${n(Y0)}) scale(${n(s * k)})`,
        S('M0 0V-150', c.dark, 7) +
          P('M0 -196C52 -150 58 -66 0 -36C-58 -66 -52 -150 0 -196Z', f) +
          S('M0 -44V-168M0 -76L24 -98M0 -76L-24 -98M0 -110L20 -130M0 -110L-20 -130', c.light, 4.5, RD) +
          [
            [-26, -102],
            [26, -102],
            [-22, -134],
            [22, -134],
            [0, -174],
          ]
            .map(([a, b]) => O(a, b, 5.5, c.acc))
            .join(''),
      );
    g +=
      tree(cx - 385 * s, 1, c.land) +
      tree(cx + 385 * s, 1, c.land) +
      tree(cx - 176 * s, 0.86, c.land) +
      tree(cx + 176 * s, 0.86, c.land);
    g +=
      house(cx - 282 * s, 118, 116, c.acc, c.dark, c.light, c.sun) +
      house(cx + 282 * s, 118, 116, c.acc, c.dark, c.light, c.sun) +
      house(cx, 160, 176, c.light, c.acc, c.dark, c.acc);
    /* a flowered border to stand on */
    g += B(x, Y0, w, h, c.dark);
    const m = Math.max(5, Math.round(w / (92 * s))),
      st = w / m;
    for (let i = 0; i < m; i++)
      g += G(
        `translate(${n(x + (i + 0.5) * st)} ${n(Y0 + 60 * s)}) scale(${n(s * 0.92)})`,
        i % 2
          ? Array.from({ length: 8 }, (_, j) =>
              P('M0 -9C9 -18 8 -30 0 -36C-8 -30 -9 -18 0 -9Z', c.light, `transform="rotate(${j * 45})"`),
            ).join('') + O(0, 0, 8, c.sun)
          : S('M0 34V-4', c.light, 4) +
              P('M0 26C-20 22 -24 6 -24 0C-8 4 0 12 0 26ZM0 26C20 22 24 6 24 0C8 4 0 12 0 26Z', c.light) +
              P('M0 0C-18 0 -18 -18 -15 -34L-6 -22L0 -36L6 -22L15 -34C18 -18 18 0 0 0Z', c.acc),
      );
    return g;
  };
  V.lake = (v) => {
    const { x, y, w, h, c, at, layer, q } = v,
      sh = y + h * 0.58;
    let g = O(at(0.2), y + h * 0.19, q * 62, c.sun) + cloud(at(0.7), y + h * 0.17, q * 1.3, c.light);
    g +=
      peak(at(0.74), sh, y + h * 0.24, w * 0.34, c.mid, c.light) +
      peak(at(0.46), sh, y + h * 0.09, w * 0.44, c.far, c.light);
    let d = '';
    const k = Math.round(w / (h * 0.075));
    for (let i = 0; i <= k; i++) d += fir(at(i / k), sh + 2, h * (0.085 + 0.035 * ((i * 7) % 3)));
    g +=
      P(d, c.land) +
      B(x, sh, w, h, c.water) +
      P(
        pl([
          [at(0.02), sh],
          [at(0.46), sh + h * 0.2],
          [at(0.9), sh],
        ]),
        C.mix(c.water, c.far, 0.45),
      );
    g += S(
      [
        [0.12, 0.05, 0.2],
        [0.58, 0.075, 0.24],
        [0.3, 0.12, 0.16],
        [0.62, 0.17, 0.2],
        [0.18, 0.215, 0.2],
      ]
        .map(([a, b, l]) => `M${n(at(a))} ${n(sh + h * b)}h${n(w * l)}`)
        .join(''),
      c.light,
      q * 6,
      RD,
    );
    g += G(
      `translate(${n(at(0.46))} ${n(sh + h * 0.2)}) scale(${n(q * 1.25)})`,
      P('M-96 -20C-84 14 84 14 96 -20C60 -4 -60 -4 -96 -20Z', c.acc) +
        P('M-20 -8L-14 -44Q-4 -54 8 -44L14 -8Z', c.dark) +
        O(-3, -64, 12, c.dark) +
        S('M-26 -52L34 10', c.dark, 6, RD),
    );
    const f = hillF(v, 1.0, 0.1, 0.5, 1);
    const bank = (t) => y + h * (0.9 + 0.09 * Math.sin(Math.PI * t));
    return (
      g +
      layer(bank, c.dark) +
      firs(
        v,
        [
          [0.03, 0.5],
          [0.12, 0.38],
          [0.2, 0.26],
          [0.97, 0.44],
          [0.89, 0.3],
        ],
        bank,
        c.dark,
      )
    );
  };
  V.farm = (v) => {
    const { x, y, w, h, c, at, layer, q } = v,
      hz = y + h * 0.5;
    let g = O(at(0.24), y + h * 0.24, q * 80, c.sun) + cloud(at(0.62), y + h * 0.16, q * 1.35, c.light);
    g +=
      layer(hillF(v, 0.5, 0.1, 0.12, 0.9), c.far) +
      layer(hillF(v, 0.54, 0.07, 0.55, 0.8), c.mid) +
      B(x, hz + h * 0.09, w, h, c.land);
    const hy = hz + h * 0.09,
      vx = at(0.42);
    let r = '';
    for (let i = -8; i <= 8; i++) {
      const a = vx + i * w * 0.035,
        b = vx + i * w * 0.2;
      r += pl([
        [a - w * 0.006, hy],
        [a + w * 0.006, hy],
        [b + w * 0.05, y + h + 5],
        [b - w * 0.05, y + h + 5],
      ]);
    }
    g += A.clip(`M${n(x)} ${n(hy)}h${n(w)}V${n(y + h + 5)}h${n(-w)}Z`, P(r, c.row || c.dark));
    const s = q * 1.45;
    g += G(
      `translate(${n(at(0.72))} ${n(hy + h * 0.07)}) scale(${n(s)})`,
      `<path d="M84 0V-150a27 27 0 0 1 54 0V0Z" fill="${c.light}"/>` +
        P('M84 -150a27 27 0 0 1 54 0Z', c.dark) +
        S('M84 -108H138M84 -66H138M84 -24H138', c.dark, 4) +
        P('M-78 0V-76L-54 -118L0 -146L54 -118L78 -76V0Z', c.acc) +
        S('M-86 -70L-58 -122L0 -152L58 -122L86 -70', c.light, 10, RD) +
        P('M-30 0V-62H30V0Z', c.light) +
        S('M-28 -60L28 -2M28 -60L-28 -2M-30 -62H30V0H-30Z', c.acc, 6) +
        P('M-14 -84V-104a14 14 0 0 1 28 0V-84Z', c.light),
    );
    const tr = (t, k) => {
      const X = at(t),
        Y = hy + 6;
      return (
        S(`M${n(X)} ${n(Y)}V${n(Y - h * 0.1 * k)}`, c.dark, q * 10) +
        `<ellipse cx="${n(X)}" cy="${n(Y - h * 0.14 * k)}" rx="${n(h * 0.052 * k)}" ry="${n(h * 0.085 * k)}" fill="${c.dark}"/>`
      );
    };
    return g + tr(0.07, 1) + tr(0.15, 1.35) + tr(0.23, 0.9);
  };
  V.desert = (v) => {
    const { x, y, w, h, c, at, layer, q } = v;
    const r = Math.min(w, h) * 0.2,
      sy = y + h * 0.42;
    let g = O(at(0.5), sy, r, c.sun);
    for (let i = 0; i < 4; i++)
      g += B(at(0.5) - r - 2, sy + r * (0.12 + i * 0.22), 2 * r + 4, r * (0.05 + i * 0.025), c.sky);
    const mesa = (a, b, top, s) => {
      const X1 = at(a),
        X2 = at(b),
        T = y + h * top,
        bb = y + h * 0.7,
        H = bb - T,
        k = H * 0.3;
      return (
        P(
          pl([
            [X1, T],
            [X2, T],
            [X2 + k * 0.35, T + H * 0.45],
            [X2 + k, bb],
            [X1 - k, bb],
            [X1 - k * 0.35, T + H * 0.45],
          ]),
          c.mid,
        ) +
        P(
          pl([
            [X1, T],
            [X2, T],
            [X2 + k * 0.12, T + H * 0.16],
            [X1 - k * 0.12, T + H * 0.16],
          ]),
          c.light,
        ) +
        P(
          pl([
            [X1 - k * 0.24, T + H * 0.32],
            [X2 + k * 0.24, T + H * 0.32],
            [X2 + k * 0.35, T + H * 0.45],
            [X1 - k * 0.35, T + H * 0.45],
          ]),
          c.far,
        )
      );
    };
    g +=
      mesa(0.07, 0.25, 0.4) +
      mesa(0.77, 0.9, 0.33) +
      layer((t) => y + h * (0.66 + 0.02 * Math.sin(t * 6)), c.far) +
      layer((t) => y + h * (0.77 - 0.045 * Math.sin(t * 4.4 + 0.4)), c.land);
    const f = (t) => y + h * (0.92 + 0.03 * Math.sin(t * 5 + 2));
    const cactus = (X, Y, s, col) =>
      S(
        `M${n(X)} ${n(Y)}V${n(Y - s)}M${n(X)} ${n(Y - s * 0.32)}H${n(X - s * 0.16)}Q${n(X - s * 0.26)} ${n(Y - s * 0.32)} ${n(X - s * 0.26)} ${n(Y - s * 0.44)}V${n(Y - s * 0.66)}M${n(X)} ${n(Y - s * 0.46)}H${n(X + s * 0.16)}Q${n(X + s * 0.26)} ${n(Y - s * 0.46)} ${n(X + s * 0.26)} ${n(Y - s * 0.58)}V${n(Y - s * 0.8)}`,
        col,
        s * 0.125,
        RD,
      );
    return (
      g +
      layer(f, c.dark) +
      cactus(at(0.15), f(0.15) + 10, h * 0.42, c.dark) +
      cactus(at(0.86), f(0.86) + 10, h * 0.3, c.dark)
    );
  };
  V.forest = (v) => {
    const { x, y, w, h, c, at, layer, q } = v;
    let g = O(at(0.5), y + h * 0.36, Math.min(w, h) * 0.26, c.sun);
    const wall = (y0, k, hs, col, off) => {
      let d = '';
      for (let i = -1; i <= k; i++) d += fir(at((i + off) / k), y0 + 4, h * hs[(i + 9) % hs.length]);
      return P(d, col) + B(x, y0, w, h, col);
    };
    g +=
      wall(y + h * 0.68, 11, [0.26, 0.34, 0.22, 0.3], c.far, 0.5) +
      wall(y + h * 0.8, 8, [0.24, 0.32, 0.27], c.mid, 0.9);
    const f = (t) => y + h * (0.9 - 0.05 * Math.sin(Math.PI * t));
    g += layer(f, c.dark);
    const trunk = (t, k, boughs) => {
      const X = at(t),
        a = w * 0.026 * k;
      return (
        P(
          `M${n(X - a)} ${n(y - 5)}H${n(X + a)}L${n(X + a * 1.15)} ${n(y + h * 0.78)}Q${n(X + a * 1.3)} ${n(y + h * 0.9)} ${n(X + a * 2.6)} ${n(y + h + 4)}H${n(X - a * 2.6)}Q${n(X - a * 1.3)} ${n(y + h * 0.9)} ${n(X - a * 1.15)} ${n(y + h * 0.78)}Z`,
          c.dark,
        ) +
        /* each bough: how far down it leaves the trunk, how far out and up it reaches, how thick it is */
        boughs
          .map(([v, out, rise, thick]) =>
            S(
              `M${n(X)} ${n(y + h * v)}Q${n(X + w * out * 0.6)} ${n(y + h * (v - 0.02))} ${n(X + w * out)} ${n(y + h * (v - rise))}`,
              c.dark,
              a * thick,
              RD,
            ),
          )
          .join('')
      );
    };
    g +=
      trunk(0.05, 1.15, []) +
      trunk(0.165, 0.75, [
        [0.2, 0.11, 0.12, 0.8],
        [0.4, -0.055, 0.09, 0.6],
      ]) +
      trunk(0.95, 1.15, []) +
      trunk(0.845, 0.7, [[0.31, -0.085, 0.11, 0.85]]);
    return (
      g +
      G(
        `translate(${n(at(0.5))} ${n(f(0.5) + 6)}) scale(${n(q * 1.5)})`,
        P(
          'M-58 -84C-34 -94 4 -92 26 -88L40 -126L34 -138L46 -138C56 -146 64 -142 68 -134L84 -124L80 -115L62 -113L50 -74C46 -60 40 -55 37 -50L40 0H30L24 -46C2 -40 -20 -42 -36 -48L-44 -28L-40 0H-50L-57 -30L-60 -54C-66 -64 -66 -78 -58 -84Z',
          c.dark,
        ) +
          S(
            'M48 -138C36 -150 26 -160 24 -182M30 -160L12 -170M56 -140C56 -156 64 -166 66 -186M59 -160L76 -168',
            c.dark,
            6,
            RD,
          ),
      )
    );
  };
  V.harbour = (v) => {
    const { x, y, w, h, c, at, layer, q } = v,
      qy = y + h * 0.6;
    let g = O(at(0.8), y + h * 0.07, q * 50, c.sun) + cloud(at(0.08), y + h * 0.1, q * 1.2, c.light);
    const k = 7,
      hw = w / k,
      cols = [c.light, c.acc, c.far, c.light, c.sun, c.wall, c.light],
      ty = [0, 1, 2, 0, 1, 2, 0],
      hs = [1.5, 1.85, 1.6, 1.95, 1.55, 1.8, 1.6];
    for (let i = 0; i < k; i++) {
      const X = x + i * hw,
        H = Math.min(hw * hs[i], h * 0.36),
        T = qy - H,
        m = X + hw / 2,
        wall = cols[i],
        tr = wall === c.light || wall === c.sun || wall === c.far ? c.dark : c.light,
        r = i % 3 === 0 ? c.acc : c.dark;
      g += B(X, T, hw + 0.4, H, wall);
      g +=
        ty[i] === 0
          ? P(
              pl([
                [X, T + 1],
                [m, T - hw * 0.5],
                [X + hw, T + 1],
              ]),
              r,
            )
          : ty[i] === 1
            ? [0, 1, 2]
                .map((j) =>
                  B(X + hw * 0.14 * j, T - hw * 0.15 * (j + 1), hw * (1 - 0.28 * j), hw * 0.15 + 1, wall),
                )
                .join('')
            : P(
                pl([
                  [X, T + 1],
                  [X + hw * 0.14, T - hw * 0.3],
                  [X + hw * 0.86, T - hw * 0.3],
                  [X + hw, T + 1],
                ]),
                r,
              );
      const rows = Math.floor((H - hw * 0.5) / (hw * 0.4));
      for (let j = 0; j < rows; j++)
        for (const e of [0.2, 0.62]) g += B(X + hw * e, T + hw * (0.2 + j * 0.42), hw * 0.18, hw * 0.26, tr);
      g += B(X + hw * 0.38, qy - hw * 0.36, hw * 0.24, hw * 0.36, tr);
    }
    g +=
      B(x, qy, w, h * 0.035, c.dark) +
      B(x, qy + h * 0.035, w, h, c.water) +
      S(
        [
          [0.06, 0.1, 0.12],
          [0.42, 0.09, 0.14],
          [0.82, 0.12, 0.12],
          [0.5, 0.2, 0.1],
          [0.04, 0.24, 0.1],
          [0.86, 0.25, 0.09],
        ]
          .map(([a, b, l]) => `M${n(at(a))} ${n(qy + h * b)}h${n(w * l)}`)
          .join(''),
        c.light,
        q * 6,
        RD,
      );
    g +=
      boat(at(0.28), y + h * 0.82, q * 1.35, c.dark, c.light, c.acc) +
      boat(at(0.72), y + h * 0.87, q * 1.6, c.dark, c.light, c.acc);
    return g + v.scal(y + h * 0.955, w / 11, c.dark);
  };
  V.sea = (v) => {
    const { x, y, w, h, c, at, q } = v,
      hz = y + h * 0.56,
      r = Math.min(w, h) * 0.2;
    let g =
      O(at(0.6), hz, r, c.sun) + cloud(at(0.68), y + h * 0.16, q * 1.35, c.light) + B(x, hz, w, h, c.water);
    g += S(
      [0.05, 0.1, 0.15, 0.2]
        .map((d, i) => `M${n(at(0.6) - r * (0.9 - i * 0.2))} ${n(hz + h * d)}h${n(2 * r * (0.9 - i * 0.2))}`)
        .join(''),
      c.sun,
      q * 9,
      RD,
    );
    g += P(
      `M${n(x - 5)} ${n(hz - h * 0.09)}H${n(at(0.26))}L${n(at(0.31))} ${n(hz + h * 0.06)}L${n(at(0.36))} ${n(hz + h * 0.2)}H${n(x - 5)}Z`,
      c.dark,
    );
    g += G(
      `translate(${n(at(0.15))} ${n(hz - h * 0.088)}) scale(${n(Math.min(q * 1.55, (h * 0.45) / 245))})`,
      P('M-30 0L-21 -176H21L30 0Z', c.light) +
        P('M-27.6 -44L-25.4 -88H25.4L27.6 -44ZM-23.4 -128L-21.6 -164H21.6L23.4 -128Z', c.acc) +
        P('M-32 -176H32V-186H-32Z', c.dark) +
        P('M-17 -186V-216H17V-186Z', c.sun) +
        P('M-24 -214L0 -240L24 -214Z', c.dark),
    );
    g += boat(at(0.68), hz + h * 0.24, q * 1.3, c.dark, c.light, c.acc);
    return g + v.scal(y + h * 0.84, w / 9, c.mid) + v.scal(y + h * 0.93, w / 9, c.dark, 0.5);
  };
  V.tropics = (v) => {
    const { x, y, w, h, c, at, layer, q } = v,
      hz = y + h * 0.58,
      r = Math.min(w, h) * 0.19;
    let g = O(at(0.6), hz - r * 0.55, r, c.sun);
    g +=
      P(
        pl([
          [at(0.62), hz + 1],
          [at(0.79), hz - h * 0.16],
          [at(0.86), hz - h * 0.13],
          [at(1.04), hz + 1],
        ]),
        c.far,
      ) +
      B(x, hz, w, h, c.water) +
      S(
        [0.04, 0.09, 0.14]
          .map(
            (d, i) =>
              `M${n(at(0.6) - r * (0.85 - i * 0.22))} ${n(hz + h * d)}h${n(2 * r * (0.85 - i * 0.22))}`,
          )
          .join(''),
        c.sun,
        q * 9,
        RD,
      ) +
      boat(at(0.82), hz + h * 0.17, q * 0.95, c.dark, c.light, c.acc);
    g +=
      layer((t) => y + h * (0.86 + 0.1 * t * t), c.light) +
      layer((t) => y + h * (0.91 + 0.09 * t * t), c.dark);
    const palm = (X, Y, H, l) => {
      const tx = X + l * H * 0.24,
        ty = Y - H;
      let o = S(
        `M${n(X)} ${n(Y)}Q${n(X + l * H * 0.02)} ${n(Y - H * 0.55)} ${n(tx)} ${n(ty)}`,
        c.dark,
        H * 0.052,
        'stroke-linecap="round"',
      );
      for (const a of [-168, -128, -90, -52, -12, 24, 156]) {
        const L = H * 0.36;
        o += P(
          `M0 0Q${n(L * 0.45)} ${n(-L * 0.4)} ${n(L)} ${n(L * 0.12)}Q${n(L * 0.5)} ${n(-L * 0.06)} 0 ${n(L * 0.08)}Z`,
          c.dark,
          `transform="translate(${n(tx)} ${n(ty)}) ${Math.cos((a * Math.PI) / 180) < 0 ? `scale(-1 1) rotate(${180 - a})` : `rotate(${a})`}"`,
        );
      }
      return (
        o +
        O(tx - H * 0.03, ty + H * 0.035, H * 0.028, c.dark) +
        O(tx + H * 0.03, ty + H * 0.035, H * 0.028, c.dark)
      );
    };
    return g + palm(at(0.1), y + h * 0.95, h * 0.72, 1) + palm(at(0.24), y + h * 0.95, h * 0.48, 1);
  };
  V.city = (v) => {
    const { x, y, w, h, c, at, q } = v,
      base = y + h * 0.74;
    let g = O(at(0.7), y + h * 0.24, q * 85, c.sun);
    [0.16, 0.24, 0.2, 0.3, 0.22, 0.34, 0.26, 0.2, 0.3, 0.18].forEach(
      (k, i) => (g += B(at(i / 10), base - h * (k + 0.14), w / 10 + 1, h, c.far)),
    );
    const T = [
      [0, 0.11, 0.26, 0],
      [0.12, 0.1, 0.4, 1],
      [0.23, 0.12, 0.3, 2],
      [0.36, 0.09, 0.5, 3],
      [0.46, 0.13, 0.34, 0],
      [0.6, 0.1, 0.44, 1],
      [0.71, 0.11, 0.28, 2],
      [0.83, 0.17, 0.36, 0],
    ];
    T.forEach(([a, b, k, t], i) => {
      const X = at(a),
        bw = w * b,
        Tt = base - h * k,
        m = X + bw / 2;
      g +=
        B(X, Tt, bw, h * k + 2, c.dark) +
        (t === 1
          ? P(
              pl([
                [X, Tt + 1],
                [m, Tt - bw * 0.6],
                [X + bw, Tt + 1],
              ]),
              c.dark,
            )
          : t === 2
            ? P(`M${n(X)} ${n(Tt + 1)}a${n(bw / 2)} ${n(bw / 2)} 0 0 1 ${n(bw)} 0Z`, c.dark)
            : t === 3
              ? B(X + bw * 0.2, Tt - h * 0.035, bw * 0.6, h * 0.04, c.dark) +
                B(m - q * 4, Tt - h * 0.13, q * 8, h * 0.1, c.dark)
              : '');
      const cl = Math.max(2, Math.round(bw / (q * 40))),
        s = bw / (cl + 0.5),
        rw = Math.floor((h * k - s) / (s * 1.15));
      for (let j = 0; j < rw; j++)
        for (let e = 0; e < cl; e++)
          if ((e * 3 + j * 5 + i) % 7 < 4)
            g += B(X + s * (e + 0.5), Tt + s * (0.55 + j * 1.15), s * 0.5, s * 0.6, c.sun);
    });
    g += B(x, base, w, h, c.water);
    const by = y + h * 0.88,
      k = 3,
      sp = w / k;
    let d = '';
    for (let i = 0; i < k; i++)
      d += `M${n(x + i * sp + sp * 0.07)} ${n(y + h + 5)}V${n(by + h * 0.13)}a${n(sp * 0.43)} ${n(h * 0.085)} 0 0 1 ${n(sp * 0.86)} 0V${n(y + h + 5)}Z`;
    return (
      g +
      S(
        [
          [0.1, 0.05, 0.14],
          [0.44, 0.07, 0.18],
          [0.76, 0.045, 0.14],
        ]
          .map(([a, b, l]) => `M${n(at(a))} ${n(base + h * b)}h${n(w * l)}`)
          .join(''),
        c.sun,
        q * 6,
        RD,
      ) +
      B(x, by, w, h, c.far) +
      P(d, c.dark)
    );
  };
  V.camp = (v) => {
    const { x, y, w, h, c, at, layer, q } = v;
    const r = q * 52,
      mx = at(0.8),
      my = y + h * 0.17;
    let g = P(
      `M${n(mx)} ${n(my - r)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 0.95)} ${n(r * 1.3)}a${n(r * 0.86)} ${n(r * 0.86)} 0 0 1 ${n(-r * 0.95)} ${n(-r * 1.3)}Z`,
      c.sun,
    );
    for (const [a, b, s] of [
      [0.08, 0.1, 9],
      [0.2, 0.24, 6],
      [0.31, 0.07, 7],
      [0.44, 0.04, 5],
      [0.62, 0.08, 8],
      [0.93, 0.3, 6],
      [0.7, 0.27, 5],
    ])
      g += P(A.star(q * s * 1.5, 4, 0.3), c.light, `transform="translate(${n(at(a))} ${n(y + h * b)})"`);
    g +=
      peak(at(0.72), y + h * 0.72, y + h * 0.3, w * 0.36, c.mid, c.light) +
      peak(at(0.4), y + h * 0.72, y + h * 0.16, w * 0.4, c.far, c.light);
    let d = '';
    for (let i = 0; i <= 14; i++) d += fir(at(i / 14), y + h * 0.75, h * (0.14 + 0.05 * ((i * 5) % 3)));
    const f = (t) => y + h * (0.79 - 0.02 * Math.sin(Math.PI * t));
    g +=
      P(d, c.land) +
      layer(() => y + h * 0.74, c.land) +
      layer(f, c.dark) +
      firs(
        v,
        [
          [0.02, 0.62],
          [0.12, 0.44],
          [0.98, 0.58],
          [0.89, 0.4],
        ],
        () => y + h * 0.88,
        c.dark,
      );
    return (
      g +
      G(
        `translate(${n(at(0.43))} ${n(y + h * 0.93)}) scale(${n(q * 1.75)})`,
        P('M0 -116L108 0H-108Z', c.acc) +
          P('M0 -116L-108 0H-40Z', c.light) +
          P('M0 -84L34 0H-34Z', c.sun) +
          S('M0 -116L-12 -132M0 -116L12 -132', c.light, 6, RD),
      ) +
      G(
        `translate(${n(at(0.7))} ${n(y + h * 0.935)}) scale(${n(q * 1.25)})`,
        P(
          'M0 -78C30 -46 36 -24 22 -4H-22C-38 -24 -18 -38 -14 -56C-6 -50 -3 -46 0 -40C6 -52 4 -64 0 -78Z',
          c.acc,
        ) +
          P('M2 -38C16 -22 14 -12 8 -4H-8C-16 -16 -2 -22 2 -38Z', c.sun) +
          S('M-36 8L34 -6M-34 -6L36 8', c.light, 9, RD),
      )
    );
  };
  const old = A.scene;
  A.scene = (kind, R, x, y, w, h, c, o) => {
    if (kind === 'canyon' || !V[kind]) return old(kind, R, x, y, w, h, c, o);
    c = { wall: c.far, acc: c.sun, land: c.mid, water: c.mid, ...c };
    const at = (t) => x + t * w,
      layer = (f, col) => {
        const p = [];
        for (let i = 0; i <= 60; i++) p.push([at(i / 60), f(i / 60)]);
        p.push([x + w, y + h + 5], [x, y + h + 5]);
        return P(pl(p), col);
      };
    const scal = (yy, st, col, off = 0) => {
      let d = `M${n(x - st)} ${n(yy)}`;
      for (let X = x - st - off * st; X < x + w + st; X += st)
        d +=
          (X < x - st * 0.99 - off * st ? '' : '') + `A${n(st / 2)} ${n(st / 2)} 0 0 0 ${n(X + st)} ${n(yy)}`;
      return P(
        `M${n(x - st - off * st)} ${n(yy)}` + d.slice(d.indexOf('A')) + `V${n(y + h + 5)}H${n(x - 2 * st)}Z`,
        col,
      );
    };
    return (
      B(x, y, w, h, c.sky) + V[kind]({ R, x, y, w, h, c, at, layer, scal, q: Math.min(w / 900, h / 560) })
    );
  };
})();
