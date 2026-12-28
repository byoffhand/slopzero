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
