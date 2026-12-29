/* Artwork that suggests a subject instead of picturing it. Drawn round 0,0 to a radius of about 200. */
(function () {
  const SZ = window.SZ,
    A = SZ.art,
    n = SZ.n,
    F = (SZ.forms = {});
  const P = (d, f, x) => `<path d="${d}" fill="${f}"${x ? ' ' + x : ''}/>`,
    S = (d, c, w, x) =>
      `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}"${x ? ' ' + x : ''}/>`,
    O = (x, y, r, f) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"/>`,
    G = (t, g) => `<g transform="${t}">${g}</g>`,
    cd = A.cd;
  const tone = (d, base, dot, box, fn, cell = 8) => P(d, base) + A.clip(d, A.dots(box, cell, 0.5, fn, dot));
  const half = (cx, cy, r, dir) =>
    `M${n(cx - r)} ${n(cy)}A${n(r)} ${n(r)} 0 0 ${dir < 0 ? 1 : 0} ${n(cx + r)} ${n(cy)}Z`;
  const poly = (a) => 'M' + a.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
  /* sound: nested half rings that swing from one side to the other */
  F.sway = (c) => {
    let g = '';
    const K = 7,
      w = 200 / K,
      cols = [c.shade, c.accent, c.base, c.shade, c.light, c.accent, c.shade];
    for (let i = 0; i < K; i++) g += P(half(-w / 2, 0, 200 - i * w, -1), cols[i]);
    for (let i = 0; i < K; i++) g += P(half(w, 0, 200 - i * w, 1), cols[i]);
    return A.clip(
      'M-215 -215H245V215H-215Z',
      g +
        A.clip(
          half(-w / 2, 0, 200, -1),
          A.dots([-215, -200, 400, 200], 9, 0.5, (x, y) => Math.max(0, x - 0.55) * 1.3, c.shade),
        ) +
        A.clip(
          half(w, 0, 200, 1),
          A.dots([-172, 0, 400, 200], 9, 0.5, (x, y) => Math.max(0, 0.45 - x) * 1.3, c.shade),
        ),
    );
  };
  /* sound: rings from two points meeting */
  F.ripple = (c) => {
    let a = '',
      b = '';
    for (let r = 8; r < 420; r += 16) {
      a += `<circle cx="-74" cy="26" r="${r}" fill="none" stroke="${c.shade}" stroke-width="7.4"/>`;
      b += `<circle cx="82" cy="-34" r="${r}" fill="none" stroke="${c.base}" stroke-width="7.4"/>`;
    }
    return A.clip(
      cd(0, 0, 200),
      P(cd(0, 0, 200), c.accent) + a + A.clip('M-30 -210L70 210H210V-210Z', P(cd(0, 0, 200), c.shade) + b),
    );
  };
  /* a flat field that swells into a ball */
  F.swell = (c) => {
    const R = 200;
    const warp = (x, y) => {
      const r = Math.hypot(x, y) / R;
      if (r >= 1) return [x, y];
      const k = Math.sin((r * Math.PI) / 2) / (r || 1);
      return [x * k, y * k];
    };
    let q = '';
    const M = 14;
    for (let i = 0; i < M; i++)
      for (let j = 0; j < M; j++) {
        if ((i + j) % 2) continue;
        const u0 = -R + (2 * R * i) / M,
          v0 = -R + (2 * R * j) / M,
          s = (2 * R) / M,
          p = [];
        for (let k = 0; k < 6; k++) p.push(warp(u0 + (s * k) / 6, v0));
        for (let k = 0; k < 6; k++) p.push(warp(u0 + s, v0 + (s * k) / 6));
        for (let k = 0; k < 6; k++) p.push(warp(u0 + s - (s * k) / 6, v0 + s));
        for (let k = 0; k < 6; k++) p.push(warp(u0, v0 + s - (s * k) / 6));
        q += poly(p);
      }
    return (
      P(cd(0, 0, R), c.accent) +
      A.clip(
        cd(0, 0, R),
        P(q, c.base) +
          A.dots(
            [-R, -R, 2 * R, 2 * R],
            8.5,
            0.5,
            (x, y) => Math.max(0, Math.hypot(x - 0.36, y - 0.34) * 1.55 - 0.42),
            c.shade,
          ),
      )
    );
  };
  /* making: a form still turning, built from stacked rims */
  F.turned = (c) => {
    const prof = [62, 70, 96, 128, 156, 172, 176, 168, 148, 118, 88, 70, 66, 78, 98, 112],
      N = prof.length,
      h = 380 / N;
    let g = '';
    for (let i = 0; i < N; i++) {
      const w = prof[N - 1 - i],
        y = 190 - i * h,
        k = [c.accent, c.base, c.accent, c.light][i % 4],
        d = `M${-w} ${n(y - h)}A${w} ${n(w * 0.2)} 0 0 1 ${w} ${n(y - h)}V${n(y)}A${w} ${n(w * 0.2)} 0 0 1 ${-w} ${n(y)}Z`;
      g +=
        tone(
          d,
          k,
          c.shade,
          [-w, y - h - w * 0.2, 2 * w, h + w * 0.4],
          (x) => Math.max(0, x * 1.35 - 0.5) + Math.max(0, 0.16 - x) * 1.6,
          7,
        ) + S(d, c.shade, 3.5, 'stroke-linejoin="round"');
    }
    return G(
      'translate(0 6)',
      g +
        `<ellipse cx="0" cy="${n(190 - N * h)}" rx="${prof[0]}" ry="${n(prof[0] * 0.2)}" fill="${c.shade}"/>`,
    );
  };
  /* heat: circles rising out of one another from a single point */
  F.simmer = (c) => {
    const cols = [c.shade, c.accent, c.base, c.shade, c.light, c.accent, c.shade, c.base],
      K = cols.length;
    let g = '';
    for (let i = 0; i < K; i++) {
      const r = 200 - i * 24.5,
        y = 200 - r - i * 1.5,
        x = 12 * Math.sin(i * 0.9),
        d = cd(x, y, r);
      g +=
        cols[i] === c.shade
          ? P(d, cols[i])
          : tone(
              d,
              cols[i],
              c.shade,
              [x - r, y - r, 2 * r, 2 * r],
              (u, v) => Math.max(0, (i % 2 ? u : 1 - u) - 0.52) * 1.5,
              8.5,
            );
    }
    return g;
  };
  /* welcome: a door open on the light */
  F.door = (c) => {
    const arch = 'M-128 200V-72A128 128 0 0 1 128 -72V200Z',
      inn = 'M-108 200V-72A108 108 0 0 1 108 -72V200Z';
    let st = '';
    for (let i = 0; i < 7; i++) {
      const r = 190 - i * 28;
      st += O(0, 60, r, i % 2 ? c.base : c.accent);
    }
    const leaf = 'M-108 200V-72C-108 -128 -70 -178 -10 -196L-10 226Z';
    return (
      P(arch, c.shade) +
      A.clip(
        inn,
        P(inn, c.base) +
          st +
          A.dots([-108, -180, 216, 380], 9, 0.785, (x, y) => Math.max(0, y - 0.45) * 0.7, c.shade),
      ) +
      tone(leaf, c.light, c.shade, [-108, -196, 98, 422], (x, y) => 0.08 + x * 0.5, 8) +
      S(leaf, c.shade, 6, 'stroke-linejoin="round"') +
      O(-28, 40, 8, c.shade)
    );
  };
  /* people: overlapping leaves turned round one centre */
  F.gather = (c) => {
    const N = 8,
      pet = 'M0 0C78 -50 84 -150 0 -200C-84 -150 -78 -50 0 0Z',
      cols = [c.accent, c.base, c.accent, c.light];
    let g = '';
    for (let i = 0; i < N; i++)
      g += G(
        `rotate(${(i * 360) / N})`,
        tone(pet, cols[i % 4], c.shade, [-84, -200, 168, 200], (x, y) => Math.max(0, x - 0.42) * 1.25, 8) +
          S('M0 -20V-176', c.shade, 3) +
          S(pet, c.shade, 4.5, 'stroke-linejoin="round"'),
      );
    return g + O(0, 0, 40, c.shade) + O(0, 0, 25, c.light) + O(0, 0, 10, c.shade);
  };
  const R0 = 'stroke-linejoin="round" stroke-linecap="round"';
  /* a whole apple: red or green whatever the sheet's colours are, unless someone chose the colours */
  F.fruit = (c) => {
    const own = SZ.tones && SZ.tones.now,
      [r, g, b] = SZ.colour.rgb(c.accent),
      green = g > r && g > b,
      skin = own ? c.accent : green ? '#7fb24a' : '#d8392b',
      leafy = own ? c.base : green ? '#2f7d4c' : '#4c9a55',
      body =
        'M0 -104C-34 -142 -112 -146 -154 -102C-204 -48 -190 52 -142 122C-108 172 -62 200 -28 190C-10 184 10 184 28 190C62 200 108 172 142 122C190 52 204 -48 154 -102C112 -146 34 -142 0 -104Z',
      leaf = 'M16 -146C26 -204 88 -236 156 -214C144 -156 84 -124 16 -146Z';
    return (
      tone(
        body,
        skin,
        c.shade,
        [-190, -140, 380, 336],
        (x, y) => Math.max(0, x * 0.8 + y * 0.75 - 0.86) * 1.5,
        9,
      ) +
      S('M-142 -14C-146 -62 -122 -92 -88 -96', c.light, 20, R0) +
      S('M-134 30V32', c.light, 20, R0) +
      S('M-58 -112Q0 -62 58 -112', c.shade, 6, R0) +
      S(body, c.shade, 6, R0) +
      S('M0 -88C-2 -130 -10 -164 -30 -196', c.shade, 17, R0) +
      tone(leaf, leafy, c.shade, [16, -224, 140, 90], (x, y) => Math.max(0, y - 0.4), 7) +
      S(leaf + 'M16 -146Q76 -164 122 -194', c.shade, 5, R0)
    );
  };
  /* rolling water: three crests, one behind the other */
  F.tide = (c) => {
    let g =
      P(cd(0, 0, 200), c.light) +
      tone(cd(62, -76, 66), c.accent, c.shade, [-4, -142, 132, 132], (x) => Math.max(0, x - 0.45) * 1.1, 8) +
      S(cd(62, -76, 66), c.shade, 5);
    [
      [-10, c.base, 0],
      [62, c.accent, 66],
      [130, c.base, 20],
    ].forEach(([y, f, o]) => {
      let d = `M-330 ${y}`;
      for (let x = -330 + o; x < 330; x += 132)
        d += `C${x + 30} ${y - 74} ${x + 104} ${y - 74} ${x + 104} ${y - 22}C${x + 104} ${y - 2} ${x + 84} ${y - 2} ${x + 82} ${y - 18}C${x + 74} ${y + 26} ${x + 112} ${y + 22} ${x + 132} ${y}`;
      const z = d + 'V260H-330Z';
      g +=
        tone(z, f, c.shade, [-210, y - 60, 420, 150], (u, v) => Math.max(0, v - 0.3) * 0.9, 8) +
        S(d, c.shade, 6, R0);
    });
    return A.clip(cd(0, 0, 200), g) + S(cd(0, 0, 200), c.shade, 6);
  };
  /* folded peaks under a sun */
  F.summit = (c) => {
    let g =
      tone(
        cd(-84, -104, 74),
        c.accent,
        c.shade,
        [-158, -178, 148, 148],
        (x) => Math.max(0, x - 0.45) * 1.1,
        8,
      ) + S(cd(-84, -104, 74), c.shade, 5);
    const pk = (x, y, w, f) => {
      const b = 170,
        l = poly([
          [x - w, b],
          [x, y],
          [x + w * 0.1, y + (b - y) * 0.45],
          [x - w * 0.12, b],
        ]),
        r = poly([
          [x, y],
          [x + w, b],
          [x - w * 0.12, b],
          [x + w * 0.1, y + (b - y) * 0.45],
        ]);
      return (
        P(l, f) + tone(r, f, c.shade, [x - w, y, 2 * w, b - y], () => 0.42, 9) + S(l + r, c.shade, 5, R0)
      );
    };
    return (
      g +
      pk(92, -86, 128, c.accent) +
      pk(-14, -172, 170, c.light) +
      pk(-112, -12, 92, c.base) +
      pk(132, 38, 72, c.base) +
      tone('M-208 170H208V200H-208Z', c.base, c.shade, [-208, 170, 416, 30], (x) => x * 0.5, 8) +
      S('M-208 170H208V200H-208Z', c.shade, 5, R0)
    );
  };
  /* three stems in a striped pot */
  F.bunch = (c) => {
    const pot = 'M-92 62H92L66 204H-66Z',
      bl = (x, y, r, f, m, k) => {
        let s = '';
        for (let i = 0; i < k; i++)
          s += G(
            `translate(${x} ${y}) rotate(${(i * 360) / k})`,
            tone(
              `M0 0C${r * 0.52} ${-r * 0.35} ${r * 0.42} ${-r} 0 ${-r}C${-r * 0.42} ${-r} ${-r * 0.52} ${-r * 0.35} 0 0Z`,
              f,
              c.shade,
              [-r * 0.5, -r, r, r],
              (u) => Math.max(0, u - 0.45) * 1.1,
              7,
            ) +
              S(
                `M0 0C${r * 0.52} ${-r * 0.35} ${r * 0.42} ${-r} 0 ${-r}C${-r * 0.42} ${-r} ${-r * 0.52} ${-r * 0.35} 0 0Z`,
                c.shade,
                4,
                R0,
              ),
          );
        return s + O(x, y, r * 0.27, c.shade) + O(x, y, r * 0.15, m);
      };
    const lf = (t) =>
      G(
        t,
        tone(
          'M0 0C34 -20 62 -66 58 -112C16 -92 -6 -44 0 0Z',
          c.base,
          c.shade,
          [0, -112, 60, 112],
          (u) => Math.max(0, u - 0.4),
          7,
        ) + S('M0 0C34 -20 62 -66 58 -112C16 -92 -6 -44 0 0Z', c.shade, 4.5, R0),
      );
    let st = '';
    for (let i = 0; i < 3; i++) st += `M-120 ${88 + i * 42}H120V${106 + i * 42}H-120Z`;
    return (
      S('M0 66V-110M-10 66C-20 10 -70 -10 -98 -44M10 66C20 20 74 4 104 -22', c.shade, 9, R0) +
      lf('translate(16 58)') +
      lf('translate(-16 58) scale(-1 1)') +
      bl(-104, -58, 66, c.light, c.accent, 6) +
      bl(110, -36, 60, c.light, c.accent, 6) +
      bl(4, -120, 92, c.accent, c.light, 8) +
      P(pot, c.base) +
      A.clip(
        pot,
        P(st, c.accent) + A.dots([-92, 62, 184, 142], 8, 0.5, (x) => Math.max(0, x - 0.5) * 1.2, c.shade),
      ) +
      S(pot, c.shade, 6, R0)
    );
  };
  /* two pairs of patterned wings */
  F.wings = (c) => {
    const up = 'M10 -8C40 -120 130 -190 196 -158C220 -84 150 6 10 16Z',
      lo = 'M10 10C80 14 150 50 140 112C122 178 44 150 10 44Z',
      half =
        tone(up, c.accent, c.shade, [10, -190, 210, 206], (x) => Math.max(0, x - 0.55) * 1.5, 8) +
        S(up, c.shade, 6, R0) +
        G(
          'translate(118 -88) rotate(48)',
          `<ellipse rx="34" ry="52" fill="${c.shade}"/><ellipse rx="22" ry="38" fill="${c.light}"/>`,
        ) +
        S('M26 -2L80 -42M30 6L98 -24', c.shade, 5, R0) +
        tone(lo, c.base, c.shade, [10, 10, 140, 150], (x, y) => Math.max(0, y - 0.45) * 1.2, 8) +
        S(lo, c.shade, 6, R0) +
        O(88, 88, 25, c.shade) +
        O(88, 88, 14, c.light);
    return (
      half +
      G('scale(-1 1)', half) +
      S('M-4 -60C-10 -104 -34 -128 -58 -130M4 -60C10 -104 34 -128 58 -130', c.shade, 6, R0) +
      `<rect x="-13" y="-70" width="26" height="172" rx="13" fill="${c.shade}"/>` +
      O(-58, -130, 7, c.shade) +
      O(58, -130, 7, c.shade)
    );
  };
  /* balance: plain solids stacked on each other */
  F.stack = (c) => {
    let g =
      tone(
        'M-150 200V120H150V200Z',
        c.accent,
        c.shade,
        [-150, 120, 300, 80],
        (x) => Math.max(0, x - 0.4),
        8,
      ) + S('M-150 200V120H150V200Z', c.shade, 5);
    const arch = 'M-118 120V40A118 118 0 0 1 118 40V120H52V52A52 52 0 0 0 -52 52V120Z';
    g +=
      tone(arch, c.base, c.shade, [-118, -78, 236, 198], (x) => Math.max(0, x - 0.35) * 1.1, 8) +
      S(arch, c.shade, 5, 'stroke-linejoin="round"');
    const dish = 'M-104 -166H104A104 88 0 0 1 -104 -166Z';
    g +=
      tone(dish, c.accent, c.shade, [-104, -166, 208, 88], (x) => Math.max(0, x - 0.35), 8) +
      S(dish, c.shade, 5, 'stroke-linejoin="round"') +
      tone(
        cd(-34, -210, 44),
        c.light,
        c.shade,
        [-78, -254, 88, 88],
        (x, y) => Math.max(0, Math.hypot(x - 0.35, y - 0.3) - 0.28),
        7,
      ) +
      S(cd(-34, -210, 44), c.shade, 5) +
      tone(
        'M22 -166L64 -262L106 -166Z',
        c.base,
        c.shade,
        [22, -262, 84, 96],
        (x) => Math.max(0, x - 0.45) * 1.4,
        7,
      ) +
      S('M22 -166L64 -262L106 -166Z', c.shade, 5, 'stroke-linejoin="round"');
    return G('translate(0 28) scale(.88)', g);
  };
  /* rhythm: a bundle of lines plucked into a wave */
  F.pluck = (c) => {
    let g = '';
    const N = 15;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1) - 0.5,
        y = t * 250;
      let d = '';
      for (let x = -230; x <= 230; x += 10) {
        const e = Math.exp(-((x / 105) ** 2));
        d += `${d ? 'L' : 'M'}${x} ${n(y + e * 92 * Math.sin(x / 34 + t * 2.4) * (1 - Math.abs(t) * 0.7))}`;
      }
      g +=
        S(d, c.shade, 17, 'stroke-linejoin="round" stroke-linecap="round"') +
        S(d, [c.accent, c.base, c.light][i % 3], 9, 'stroke-linejoin="round" stroke-linecap="round"');
    }
    return g;
  };
  F.draw = (k, c, x, y, s, rot) =>
    G(`translate(${n(x)} ${n(y)}) scale(${n(s * 1000) / 1000}) rotate(${n(rot || 0)})`, F[k](c));
})();
