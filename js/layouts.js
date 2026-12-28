/* Layouts for Sunrise, Headliner and Cutout. Each one plans the whole sheet round its artwork, in colour sets chosen for it. */
(function () {
  const SZ = window.SZ, A = SZ.art, C = SZ.colour, n = SZ.n, T = SZ.text, { P, S, G } = A, TAU = 6.2831853, up = (s) => s.toUpperCase();
  let W = 900, H = 1200;
  const O = (x, y, r, f) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"/>`, B = (x, y, w, h, f) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}"/>`, ring = (x, y, r, w, f) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${f}" stroke-width="${n(w)}"/>`;
  const at = (cx, cy, r, a) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`, round = 'stroke-linejoin="round"';
  const sheet = (bg, g) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${bg}"/>${g}</svg>`;
  const wide = (font, s, size, track = 0) => (SZ.outline(font, s, track).w * size) / 100;
  const mid = (s, y, size, font, fill, w, track = 0) => T(s, { font, size, track, x: W / 2, y, anchor: 'm', fill, maxW: w }).svg;
  /* a small turn of hue, so two posters in one set are never quite the same */
  const tint = (set, R) => { if (SZ.tones.now) return set; const t = R.r(-5, 5), go = (v) => (Array.isArray(v) ? v.map(go) : typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, go(q)])) : C.lum(v) > 0.93 || C.chroma(v) < 0.02 ? v : C.shift(v, 0, 0, t)); return go(set); };
  const reads = (c, list, min = 3.4) => C.on(c.bg, [...list, c.ink], min);

  /* ---------- Sunrise: symmetrical suns, drawn with a compass ---------- */
  /* centred rows of [parts, size, font, colour, tracking, gap]; parts share a line while they fit, and long ones wrap */
  function centred(rows, w) {
    let g = '', y = 0;
    for (const [list, size, font, fill, track, gap] of rows) {
      const bits = list.flatMap((q) => { if (wide(font, q, size, track) <= w * 1.12) return [q]; const o = []; let t = ''; for (const v of q.split(' ')) { if (t && wide(font, t + ' ' + v, size, track) > w) { o.push(t); t = v; } else t = t ? t + ' ' + v : v; } return [...o, t]; });
      const wrap = (m) => { const o = []; let l = ''; for (const s of bits) { const t = l ? l + '   ·   ' + s : s; if (l && wide(font, t, size, track) > m) { o.push(l); l = s; } else l = t; } if (l) o.push(l); return o; };
      /* the narrowest width that needs no extra line keeps the lines even */
      let lines = wrap(w); for (let m = w * 0.95; m > w * 0.4; m *= 0.95) { const t = wrap(m); if (t.length > lines.length) break; lines = t; }
      for (const l of lines) { y += SZ.capH(font, size); g += mid(l, y, size, font, fill, w, track); y += gap; } }
    return { svg: g, y };
  }
  const facts = (d, c, sf, w, more = []) => { const b = reads(c, [c.b]), t = sf === 'josefin' ? 0.06 : 0.025; return centred([[more, 27, sf, b, 0.02, 24], [d.when.map(up), 37, sf, c.ink, t, 24], [d.where.map(up), 28, sf, sf === 'federo' ? c.ink : b, t, 21], [d.fine.map(up), 23, sf, sf === 'federo' ? reads(c, [c.a]) : c.ink, t, 15]], w); };
  /* sets a block in the space between two heights, smaller if it must be */
  const place = (b, y1, y2) => { const k = Math.min(1, (y2 - y1) / Math.max(1, b.y)); return G(`translate(${n((W / 2) * (1 - k))} ${n(y1 + (y2 - y1 - b.y * k) / 2)}) scale(${n(k * 1000) / 1000})`, b.svg); };
  /* the words that go inside a disc, and whatever has to sit below it instead */
  const fits = (d, sf, r) => d.support.length <= 2 && d.support.every((s) => wide(sf, s, 28, 0.02) < r * 1.75);
  function inDisc(d, font, sf, cy, r, col, small) {
    const roomy = fits(d, sf, r), sup = roomy ? d.support : [], kh = d.kicker ? 46 : 0, x = W / 2;
    const t = SZ.rag(d.title, { font, x, y: 0, width: r * 1.62, maxH: r * (sup.length ? 0.92 : 1.05), maxLines: 3, maxSize: 180, lead: font === 'germania' ? 0.84 : 0.92, anchor: 'm', fill: col }), th = t.y2 - t.y1; let y = cy - (kh + th + sup.length * 36) / 2, g = ''; const chord = (yy) => 2 * Math.sqrt(Math.max(1, r * r - (yy - cy) ** 2)) - 56;
    if (kh) { g += mid(d.kicker, y + 20, 27, sf, small, chord(y), 0.02); y += kh; } g += G(`translate(0 ${n(y - t.y1)})`, t.svg); y += th + 40; for (const s of sup) { g += mid(s, y, 28, sf, small, chord(y), 0.02); y += 36; }
    return { svg: g, more: roomy ? [] : d.support };
  }
  const petals = (cx, cy, r, len, k, f, w = 1, phase = 0) => { let s = ''; const st = TAU / k; for (let i = 0; i < k; i++) { const a = -Math.PI / 2 + (i + phase) * st, h = (st / 2) * w; s += `M${at(cx, cy, r, a - h)}Q${at(cx, cy, r + len * 0.62, a - h * 0.95)} ${at(cx, cy, r + len, a)}Q${at(cx, cy, r + len * 0.62, a + h * 0.95)} ${at(cx, cy, r, a + h)}Z`; } return P(s, f); };
  /* rays spread evenly from angle a0 over a sweep, thin at the root */
  const rays = (cx, cy, r0, r1, k, w, f, phase = 0.5, a0 = Math.PI, sweep = Math.PI) => { let s = ''; for (let i = 0; i < k; i++) { const a = a0 + ((i + phase) / k) * sweep; s += `M${at(cx, cy, r0, a - w * 0.3)}L${at(cx, cy, r1, a - w)}L${at(cx, cy, r1, a + w)}L${at(cx, cy, r0, a + w * 0.3)}Z`; } return P(s, f); };
  /* ringed scallops piled in rows on a flat base, widest row first */
  const pile = (cx, y0, r, rows, c) => { let g = ''; for (let j = rows.length - 1; j >= 0; j--) for (let i = 0; i < rows[j]; i++) { const x = cx + (i - (rows[j] - 1) / 2) * r * 2, y = y0 - j * r * 0.98; g += O(x, y, r * 1.02, c.bg) + [0.87, 0.57].map((q) => ring(x, y, r * q, r * 0.15, c.a)).join('') + O(x, y, r * 0.34, c.a); } return A.clip(`M-20 -20H${W + 20}V${n(y0)}H-20Z`, g); };
  const halo = (svg, bg, w) => svg.replace(/<path d="([^"]+)" fill="[^"]+"\/>/g, (m, q) => S(q, bg, w, round)) + svg;
  const frame = (f) => S(`M12 12H${W - 12}V${H - 12}H12Z`, f, 24);
  const far = () => Math.hypot(W, H);

  const suns = {
    /* needles of light round a dark disc that holds the words */
    eclipse(d, c, [font, sf]) { const probe = facts(d, c, sf, W - 120, fits(d, sf, W * 0.32) ? [] : d.support).y, ph = Math.min(H * 0.4, Math.max(probe ? 232 : 0, probe ? probe + 100 : 0)), base = H - ph, cx = W / 2, cy = probe ? base * 0.4835 : H / 2, r = Math.min(W * 0.325, base * 0.302), N = 144, long = [1, 0.52, 0.66, 0.52, 0.82, 0.52, 0.66, 0.52]; let g = '';
      const needles = (len, f, phase) => { let s = ''; for (let i = 0; i < N; i++) { const a = ((i + phase) / N) * TAU - Math.PI / 2; s += `M${at(cx, cy, r + 46, a - 0.0185)}L${at(cx, cy, r + 46 + len(i), a)}L${at(cx, cy, r + 46, a + 0.0185)}Z`; } return P(s, f); };
      g += needles((i) => Math.max(800, far() * 0.62) * long[i % 8], c.a, 0) + needles((i) => 250 * (i % 2 ? 0.72 : 1), c.b, 0.5); let beads = ''; for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; beads += A.cd(cx + (r + 32) * Math.cos(a), cy + (r + 32) * Math.sin(a), i % 2 ? 4 : 8); }
      g += O(cx, cy, r + 50, c.bg) + P(beads, c.b) + ring(cx, cy, r + 9.5, 9, c.a) + ring(cx, cy, r - 4.5, 3, c.a); const w = inDisc(d, font, sf, cy, r, c.ink, reads(c, [c.b])); g += w.svg; if (!probe && !w.more.length) return sheet(c.bg, g);
      /* the words below stand on a stepped plinth */
      const b = probe ? base : H - 150, u = W / 900; let st = '', ln = ''; for (let i = 0; i < 4; i++) { const x = (250 + i * 66) * u, y = b - 48 + i * 16; st += `M${n(cx - x)} ${n(y)}H${n(cx + x)}V${H + 9}H${n(cx - x)}Z`; ln += `M${n(cx - x - 66 * u)} ${n(y + 16)}H${n(cx - x)}V${n(y)}M${n(cx + x + 66 * u)} ${n(y + 16)}H${n(cx + x)}V${n(y)}`; }
      return sheet(c.bg, g + P(st + `M0 ${n(b + 16)}H${W}V${H + 9}H0Z`, c.bg) + S(`M${n(cx - 250 * u)} ${n(b - 48)}H${n(cx + 250 * u)}` + ln, c.a, 5) + place(facts(d, c, sf, W - 120, w.more), b + 8, H - 38)); },
    /* nested arches open onto a sun */
    gate(d, c, [font, sf], R) { const cx = W / 2, base = Math.round(H * 0.575), Ro = Math.min(W / 2, base - 66), leg = Math.max(12, base - 50 - Ro), y0 = base - leg, K = 9, pitch = (34 * Ro) / 450; let g = '';
      for (let i = 0; i < K; i++) { const r = Ro - i * pitch, f = i % 2 ? c.bg : [c.a, c.b, c.d][(i / 2) % 3]; g += P(`M${n(cx - r)} ${base}V${n(y0 + i * 2)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r)} ${n(y0 + i * 2)}V${base}Z`, f); }
      const r = Ro - K * pitch + 8, win = `M${n(cx - r)} ${base}V${n(y0 + 18)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r)} ${n(y0 + 18)}V${base}Z`, q = r / 152; let ray = ''; for (let i = 0; i < 30; i++) { const a = Math.PI + (i / 30) * Math.PI; ray += `M${n(cx)} ${base}L${at(cx, base, 900, a)}L${at(cx, base, 900, a + Math.PI / 60)}Z`; }
      g += A.clip(win, B(cx - r, y0 - r, 2 * r, leg + r + 30, c.d) + P(ray, c.b) + O(cx, base, 92 * q, c.d) + O(cx, base, 78 * q, c.a)) + B(0, base, W, 12, c.a) + B(0, base + 20, W, 5, c.a) + B(0, base + 32, W, 2.4, c.a);
      if (R.chance(0.3)) { let co = ''; for (let i = 0; i < 7; i++) { const v = 18 + i * 17; co += `M0 ${v}A${v} ${v} 0 0 0 ${v} 0M${W} ${v}A${v} ${v} 0 0 1 ${W - v} 0`; } g += S(co, c.a, 5); }
      const f = facts(d, c, sf, W - 110, d.support), room = H - 34 - (base + 68), kh = d.kicker ? 38 : 0, b = reads(c, [c.b]), t = SZ.rag(d.title, { font, x: cx, y: 0, width: W - 100, maxH: Math.max(room * 0.36, Math.min(room * 0.62, room - kh - f.y - 30)), maxLines: 3, maxSize: 190, lead: 0.9, anchor: 'm', fill: c.ink }), th = t.y2 - t.y1; let y = base + 68;
      if (kh) { g += mid(up(d.kicker), y + 14, 25, sf, b, W - 200, 0.12); y += kh; } g += G(`translate(0 ${n(y - t.y1)})`, t.svg); y += th + 30; return sheet(c.bg, g + (f.y ? place(f, y, H - 34) : '')); },
    /* a banded sun setting into a sea of scales that grow towards you */
    tide(d, c, [font, sf]) { const cx = W / 2, hz = Math.round(H * 0.637), r = Math.min(256, hz * 0.335, W * 0.285), two = d.support.length <= 2, sup = two ? d.support : [], b = reads(c, [c.b]), sky = C.mix(c.bg, c.a, 0.13); let s = '', g = '';
      for (let i = 0; i < 48; i++) { const a = Math.PI + ((i + 0.5) / 48) * Math.PI, e = [0.026, 0.006, 0.013, 0.006][i % 4], q = far() * 1.1; s += `M${at(cx, hz, r + 30, a - e * 0.5)}L${at(cx, hz, q, a - e)}L${at(cx, hz, q, a + e)}L${at(cx, hz, r + 30, a + e * 0.5)}Z`; }
      g += P(s, sky) + O(cx, hz, r + 26, c.bg) + O(cx, hz, r, c.a); for (let i = 0; i < 9; i++) g += B(cx - r - 2, hz - ((26 + i * 22) * r) / 256, 2 * r + 4, ((15 - i * 1.5) * r) / 256, c.bg); g += ring(cx, hz, r + 14, 5, c.b) + B(0, hz, W, H, c.bg); let y = hz + 14, q = 30, row = 0, sea = '';
      while (y < H + 150) { const st = q * 2; for (let x = cx - Math.ceil(cx / st + 1) * st + (row % 2 ? 0 : q); x < W + q; x += st) sea += O(x, y + q * 0.55, q, c.bg) + [1, 0.76, 0.52].map((v, i) => ring(x, y + q * 0.55, q * (v - 0.05), q * (0.12 - i * 0.015), i === 1 ? c.b : c.a)).join('') + O(x, y + q * 0.55, q * 0.28, c.b); y += q * 0.56; q *= 1.13; row++; }
      g += A.clip(`M0 ${hz}H${W}V${H}H0Z`, sea) + B(0, hz - 4, W, 8, c.a); let ty = 70; if (d.kicker) { g += halo(mid(up(d.kicker), ty + 18, 27, sf, b, W - 140, 0.12), c.bg, 22); ty += 50; }
      const t = SZ.stack(d.title, { font, x: 64, y: 0, width: W - 128, maxH: Math.max(130, hz - r - 44 - ty - (sup.length ? 22 + sup.length * 40 : 0)), maxLines: 3, gap: 20, ratio: 1.7, fill: c.ink }), dx = (W - (t.x2 - t.x1)) / 2 - t.x1; g += G(`translate(${n(dx)} ${ty})`, halo(t.svg, c.bg, 26)); let sy = ty + t.y2 + 46; for (const v of sup) { g += halo(mid(v, sy, 31, sf, b, W - 140, 0.02), c.bg, 20); sy += 40; }
      /* the facts are held in a stepped panel */
      const f = facts(d, c, sf, W - 250, two ? [] : d.support); if (!f.y) return sheet(c.bg, g); const ph = Math.min(H - 56 - hz - 26, f.y + 62), py = H - 56 - ph, px = 90, pw = W - 180, k = 16, step = (v) => `M${px + v + k} ${n(py + v)}H${px + pw - v - k}v${k}h${k}V${n(py + ph - v - k)}h${-k}v${k}H${px + v + k}v${-k}h${-k}V${n(py + v + k)}h${k}Z`;
      return sheet(c.bg, g + P(step(-9), c.a) + P(step(0), c.bg) + S(step(9), c.a, 2) + place(f, py + 34, py + ph - 24)); },
    /* a low sun edged with petals, and clouds either side */
    daybreak(d, c, [font, sf]) { const cx = W / 2, r = W * 0.4556, probe = facts(d, c, sf, W * 0.61), rise = Math.max(408, Math.min(H * 0.42, probe.y + 200)), cy = H + r - rise, b = reads(c, [c.b, c.a]), u = W / 900, cl = cy - r - 50; let g = rays(cx, cy, r, far() * 1.4, 25, 0.0085, c.ink) + rays(cx, cy, r, far() * 1.4, 24, 0.0035, c.a);
      for (const s of [-1, 1]) g += pile(cx + s * 254 * u, cl, 42 * u, [4, 3, 2, 1], c) + B(cx + s * 254 * u - 172 * u, cl, 344 * u, 6, c.a); g += O(cx, cy, r + 62, c.bg) + petals(cx, cy, r + 16, 104, 56, c.bg, 1.25) + petals(cx, cy, r + 16, 88, 56, c.ink, 0.92) + petals(cx, cy, r + 16, 46, 56, c.a, 0.5, 0.5) + O(cx, cy, r + 22, c.ink) + O(cx, cy, r, c.bg) + ring(cx, cy, r - 16, 4, c.a);
      const top = 92, end = cl - 168 * u, long = d.support.length > 2, sup = long ? [] : d.support, kh = d.kicker ? 56 : 0, t = SZ.rag(d.title, { font, x: cx, y: 0, width: W - 170, maxH: Math.max(110, end - top - kh - sup.length * 42 - 20), maxLines: 4, maxSize: 210, lead: 0.84, anchor: 'm', fill: c.ink }), y = top + Math.max(0, (end - top - kh - (t.y2 - t.y1) - sup.length * 42) * 0.3); let small = ''; if (kh) small += mid(d.kicker, y + 22, 33, sf, b, W - 160); sup.forEach((s, i) => { small += mid(s, y + kh + t.y2 - t.y1 + 48 + i * 42, 35, sf, b, W - 130); });
      return sheet(c.bg, g + G(`translate(0 ${n(y + kh - t.y1)})`, halo(t.svg, c.bg, 52)) + halo(small, c.bg, 34) + place(facts(d, c, sf, W * 0.61, long ? d.support : []), cy - r + 100, H - 50) + frame(c.ink)); },
    /* a pale disc ringed with petals holds the words above a bank of cloud */
    noon(d, c, [font, sf]) { const cx = W / 2, probe = facts(d, c, sf, W * 0.76, fits(d, sf, W * 0.29) ? [] : d.support).y, fh = Math.min(H * 0.3, probe), top = H - 58 - fh, line = probe ? top - 40 : H - 110, r = Math.min(W * 0.298, (line - 24) * 0.3045), cy = 24 + (line - 24) * 0.4745; let g = rays(cx, cy, r, far(), 20, 0.012, c.ink, 0.5, 0, TAU) + rays(cx, cy, r, far(), 20, 0.0035, c.ink, 0, 0, TAU), k = r / 268;
      g += O(cx, cy, r + 118 * k, c.bg) + petals(cx, cy, r + 26 * k, 92 * k, 44, c.ink, 0.9) + petals(cx, cy, r + 26 * k, 50 * k, 44, c.a, 0.5, 0.5) + O(cx, cy, r + 30 * k, c.bg) + O(cx, cy, r + 20 * k, c.a) + O(cx, cy, r + 12 * k, c.bg) + O(cx, cy, r, c.ink); const w = inDisc(d, font, sf, cy, r, c.bg, C.on(c.ink, [C.mix(c.a, c.bg, 0.35), c.bg], 4.5)); g += w.svg + B(0, line, W, H, c.bg);
      const u = W / 900; for (const s of [-1, 1]) g += pile(cx + s * 338 * u, line, 38 * u, [5, 3, 1], c); g += pile(cx, line, 38 * u, [6, 4, 2], c) + B(0, line, W, 7, c.a); const f = facts(d, c, sf, W * 0.76, w.more); return sheet(c.bg, g + (f.y ? place(f, line + 34, H - 50) : '') + frame(c.ink)); },
  };
  const dusk = [
    { bg: '#17122b', ink: '#fbf0dc', a: '#f0b24a', b: '#ee6a4c', d: '#33285c' }, { bg: '#0f3d3e', ink: '#fbf0dc', a: '#f2c14e', b: '#f08a6c', d: '#0a2a2c' }, { bg: '#8f1d2c', ink: '#fdf1e0', a: '#f6b93f', b: '#ffd9a8', d: '#5f0f1c' }, { bg: '#17265c', ink: '#fff6e6', a: '#ff7a59', b: '#ffd0a6', d: '#0e1840' },
    { bg: '#191a1f', ink: '#f7efe0', a: '#e9dcc0', b: '#e2583e', d: '#2c4bd0' }, { bg: '#3a1747', ink: '#fdebd3', a: '#f5a13c', b: '#f08bab', d: '#260b31' }, { bg: '#193a27', ink: '#f8ebd5', a: '#ef783e', b: '#f7b98a', d: '#0f2618' }, { bg: '#5a2413', ink: '#fdeed6', a: '#f2a93b', b: '#f3c9a0', d: '#38130a' },
  ], day = [{ bg: '#f4e6cf', ink: '#20234a', a: '#20234a', b: '#d8452e', d: '#e9a23b' }, { bg: '#f6d3c6', ink: '#4a1226', a: '#4a1226', b: '#c7341f', d: '#e88a5a' }, { bg: '#d3e8da', ink: '#14342f', a: '#14342f', b: '#d9482b', d: '#5fa58c' }];
  /* only for chosen colours, so that a mid-tone can lead too */
  const warm = [{ bg: '#e2653f', ink: '#fff3df', a: '#fff3df', b: '#ffd45c', d: '#8f2a1c' }, { bg: '#eeb13a', ink: '#2a1420', a: '#2a1420', b: '#8f2a1c', d: '#d8652e' }];
  const petalled = [{ bg: '#193a27', ink: '#f8ebd5', a: '#ef783e', b: '#ef783e' }, { bg: '#193a27', ink: '#f8ebd5', a: '#ef783e', b: '#ef783e' }, { bg: '#1c2350', ink: '#f8ebd5', a: '#f0913c', b: '#f0913c' }, { bg: '#6e1a22', ink: '#f9e7cb', a: '#f0a23a', b: '#f0a23a' }, { bg: '#10454a', ink: '#f8ecd6', a: '#f28a5e', b: '#f28a5e' }, { bg: '#3d1a45', ink: '#fae6cd', a: '#f0895a', b: '#f0895a' }];

  /* ---------- Headliner: the drawing is larger than the sheet and the type works round it ---------- */
  const inks = (c) => ({ base: c.o1, shade: c.o2, light: c.o3 || C.mix(c.o1, '#ffffff', 0.5), accent: c.o4 });
  /* columns of facts; a long last column is split in two */
  const pull = (d, kick) => { const l = [...(kick && d.kicker ? [d.kicker] : []), ...d.support, ...d.fine], h = l.length > 4 ? Math.ceil(l.length / 2) : l.length; return [d.when, d.where, l.slice(0, h), l.slice(h)].filter((q) => q.length); };
  const strip = (cells, y, c, sf, most) => { if (!cells.length) return { svg: '', y2: y }; const cw = (W - 68) / cells.length, draw = (z) => { let g = B(34, y, W - 68, 5, c.ink), y2 = y; cells.forEach((q, i) => { const s = SZ.para(q, { font: sf, size: z, x: 34 + i * cw, y: y + 18, width: cw - 22, lead: 1.24, fill: c.ink }); g += s.svg; y2 = Math.max(y2, s.y2); }); return { svg: g, y2 }; }; let z = 24, s = draw(z); while (s.y2 - y > most && z > 15) s = draw(--z); return s; };
  const slab = (d, font, o) => SZ.stack(up(d.title), { font, x: 34, y: 0, width: W - 68, maxLines: 3, ...o });
  /* the headline face, first in seeded order that fills the sheet */
  const best = (faces, R, make) => { const l = R.shuffle(faces).map((f) => [f, make(f)]); return l.find((q) => q[1].fill > 0.97) || l.sort((a, b) => b[1].fill - a[1].fill)[0]; };
  const gigs = {
    /* the last line crosses a disc bigger than the sheet, and changes colour as it does */
    bleed(d, c, R, sf) { const s = strip(pull(d, true), 34, c, sf, H * 0.17), top = s.y2 + 30, [, t] = best(['archivo', 'league', 'anton', 'bowlby'], R.type, (f) => slab(d, f, { gap: 18, ratio: 2.2, maxH: Math.min(560, H * 0.42) })), last = t.items[t.items.length - 1], y1 = top + last.y1 - 14, r = Math.max(W * 0.5, Math.min(W * 0.62, (H - y1) * 0.64)), cy = y1 + r, cx = W * R.layout.pick([0.56, 0.5, 0.44]), kind = R.art.pick(['ripple', 'simmer', 'swell', 'sway']);
      const ds = t.items.map((i) => i.d).join(''), id = SZ.id(), art = G(`translate(${n(cx)} ${n(cy)}) rotate(${n(R.art.r(-16, 24))}) scale(${n((r / 200) * 1000) / 1000})`, SZ.forms[kind](inks(c)));
      /* a solid cap behind the crossing line, so rings never run through the letters */
      return sheet(c.bg, G(`translate(0 ${n(top)})`, P(ds, c.hot || c.t)) + `<clipPath id="${id}"><path d="${A.cd(cx, cy, r)}"/></clipPath><g clip-path="url(#${id})">${art}${B(0, 0, W, top + last.y2 + 24, c.o2)}${G(`translate(0 ${n(top)})`, P(ds, c.t2))}</g>` + s.svg + A.wear(R.art, c.bg, 340)); },
    /* one drawing cut into bands that slip sideways to let the headline through */
    slice(d, c, R, sf) { const cells = pull(d), s0 = strip(cells, 0, c, sf, H * 0.17), fy = H - 34 - s0.y2, [, t] = best(['anton', 'archivo', 'league', 'bowlby', 'sofia'], R.type, (f) => slab(d, f, { gap: 0, ratio: 2.4, maxH: H * 0.36 })), L = t.items, gap = 16, th = L.reduce((a, i) => a + i.h, 0), k = L.length + 1, bh = (fy - (cells.length ? 30 : 0) - 34 - th - gap * 2 * L.length) / k;
      const kind = R.art.pick(['pluck', 'gather', 'swell', 'sway', 'simmer', 'ripple']), scale = Math.max(1.75 * (W / 900), Math.min(2.6 * (W / 900), (bh * k) / 400)), rot = R.art.r(8, 22), dir = R.layout.chance(0.5) ? 1 : -1, pic = SZ.forms[kind](inks(c)); let y = 34, g = '', from = (-bh * k) / 2;
      for (let i = 0; i < k; i++) { g += A.clip(`M0 ${n(y)}H${W}V${n(y + bh)}H0Z`, B(0, y, W, bh, i % 2 ? c.p2 : c.p1) + G(`translate(${n(W / 2 + dir * [-70, 95, -50, 60][i % 4])} ${n(y - from)}) scale(${n(scale * 100) / 100}) rotate(${n(rot)})`, pic)); y += bh + gap; from += bh; if (i < L.length) { g += G(`translate(0 ${n(y - L[i].y1)})`, P(L[i].d, c.t)); y += L[i].h + gap; } }
      if (d.kicker) { const z = T(up(d.kicker), { font: sf, size: 25, x: 34, y: 78, fill: c.bg, maxW: W - 200 }); g += B(20, 50, z.x2 + 14 - 20, 42, c.t) + z.svg; } return sheet(c.bg, g + G(`translate(0 ${n(fy)})`, s0.svg) + A.wear(R.art, c.bg, 340)); },
    /* the headline climbs the side of the sheet */
    upright(d, c, R, sf) { const [, t] = best(['anton', 'league', 'archivo', 'sofia'], R.type, (f) => SZ.stack(up(d.title), { font: f, x: 0, y: 0, width: H - 68, maxH: W * 0.46, maxLines: 3, gap: 20, ratio: 1.9 })), tw = t.y2, x = 34 + tw + 34, w = W - 34 - x, blocks = [[d.kicker ? [d.kicker] : [], 30], [d.support, 27], [d.when, 36], [d.where, 30], [d.fine, 23]].filter((q) => q[0].length);
      const draw = (k) => { let y = 0, g = ''; for (const [q, z] of blocks) { const p = SZ.para(q, { font: sf, size: z * k, x, y: y + 17, width: w, lead: 1.16, fill: c.ink }); g += B(x, y, w, 5, c.ink) + p.svg; y = p.y2 + 18; } return { svg: g, y }; }; let k = 1, b = draw(1); while (b.y > H * 0.55 && k > 0.55) b = draw((k -= 0.05));
      const y1 = H - 16 - b.y, r = Math.min(W * 0.445, (y1 - 24) * 0.52), kind = R.art.pick(['swell', 'ripple', 'gather', 'turned', 'simmer', 'sway']), cx = Math.max(W - 60, x + r * (kind === 'turned' ? 0.9 : 1) - 14), cy = kind === 'swell' || kind === 'ripple' || kind === 'simmer' ? y1 - 24 - r : Math.max(r * 0.98, y1 - 44 - r);
      return sheet(c.bg, G(`translate(${n(cx)} ${n(cy)}) rotate(${n(R.art.r(10, 26))}) scale(${n((r / 200) * 100) / 100})`, SZ.forms[kind](inks(c))) + G(`translate(34 ${H - 34}) rotate(-90)`, P(t.items.map((i) => i.d).join(''), c.t)) + G(`translate(0 ${n(y1)})`, b.svg) + A.wear(R.art, c.bg, 340)); },
  };
  /* t: headline, hot: headline beside a disc of its own colour, t2: headline where it crosses the drawing, o1 to o4: the drawing, p1 and p2: the bands */
  const K = '#15151a', bills = [
    { bg: '#f0e7d6', ink: K, t: '#e23d28', t2: '#f0e7d6', o1: '#f0e7d6', o2: K, o4: '#e23d28', p1: '#f2c12e', p2: '#8fb8e8' },
    { bg: '#f2c12e', ink: K, t: K, hot: '#2347a8', t2: '#fff3df', o1: '#f7efdc', o2: K, o3: '#ffffff', o4: '#f2a7b8', p1: '#e4502e', p2: '#2b59c3' },
    { bg: '#2440c8', ink: '#f6efe0', t: '#f6efe0', t2: '#ffcf3a', o1: '#ff8fa8', o2: '#10143a', o4: '#f6efe0', p1: '#ffcf3a', p2: '#e8492f' },
    { bg: '#f4b62c', ink: '#1a1412', t: '#1a1412', hot: '#b92a16', t2: '#fff3df', o1: '#f4b62c', o2: '#1a1412', o3: '#fff3df', o4: '#e8462c', p1: '#fff3df', p2: '#f2a7b8' },
    { bg: '#f3ecdf', ink: '#12372a', t: '#12372a', hot: '#c93a22', t2: '#f3ecdf', o1: '#fdf6e6', o2: '#12372a', o4: '#e4502e', p1: '#f5a8b8', p2: '#f2c12e' },
    { bg: '#ddd3f3', ink: '#1c1440', t: '#1c1440', hot: '#5b36c4', t2: '#fff6ea', o1: '#ffd0a8', o2: '#1c1440', o3: '#fff6ea', o4: '#ff6a3d', p1: '#ffd45c', p2: '#8d7be0' },
    { bg: '#e2452b', ink: '#fff1dc', t: '#fff1dc', t2: '#ffc93c', o1: '#ffc93c', o2: '#1c0f12', o3: '#fff1dc', o4: '#f7a8b4', p1: '#1f4fbf', p2: '#ffc93c' },
    { bg: '#bfe0d2', ink: '#132a3a', t: '#132a3a', hot: '#c03a20', t2: '#fdf6e6', o1: '#fdf6e6', o2: '#132a3a', o4: '#ef5a3c', p1: '#f4b93a', p2: '#f5a8b8' },
    { bg: '#16161b', ink: '#f6efe0', t: '#f6efe0', t2: '#f6efe0', o1: '#f6efe0', o2: '#2a1f5c', o4: '#ff6b43', p1: '#ffcf3a', p2: '#7fd0c0' },
    { bg: '#f7b7c3', ink: '#3a0f1e', t: '#c4242f', t2: '#ffe9d6', o1: '#ffe9d6', o2: '#3a0f1e', o4: '#e2452b', p1: '#ffd45c', p2: '#2f7f6b' },
  ];

  /* ---------- Cutout: cut paper with one screened drawing on top ---------- */
  const edge = (svg, r) => { const id = SZ.id(); return `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="m"/><feFlood flood-color="#fffdf7"/><feComposite in2="m" operator="in" result="e"/><feMerge><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`; };
  const tile = { q0: (x, y, s, f) => P(`M${x} ${y}H${x + s}A${s} ${s} 0 0 1 ${x} ${y + s}Z`, f), q1: (x, y, s, f) => P(`M${x + s} ${y}V${y + s}A${s} ${s} 0 0 1 ${x} ${y}Z`, f), q2: (x, y, s, f) => P(`M${x + s} ${y + s}H${x}A${s} ${s} 0 0 1 ${x + s} ${y}Z`, f), q3: (x, y, s, f) => P(`M${x} ${y + s}V${y}A${s} ${s} 0 0 1 ${x + s} ${y + s}Z`, f), up: (x, y, s, f) => P(`M${x} ${y + s}A${s / 2} ${s / 2} 0 0 1 ${x + s} ${y + s}Z`, f), dn: (x, y, s, f) => P(`M${x} ${y}A${s / 2} ${s / 2} 0 0 0 ${x + s} ${y}Z`, f),
    leaf: (x, y, s, f) => P(`M${x} ${y}H${x + s / 2}A${s / 2} ${s / 2} 0 0 1 ${x + s} ${y + s / 2}V${y + s}H${x + s / 2}A${s / 2} ${s / 2} 0 0 1 ${x} ${y + s / 2}Z`, f), bars: (x, y, s, f) => [0, 1, 2, 3].map((i) => B(x, y + (i * s) / 4, s, s / 8, f)).join(''), dots: (x, y, s, f) => A.dots([x, y, s, s], s / 9, 0.785, (u, v) => 0.12 + 0.62 * v, f) };
  const captions = (d, c) => { const cells = [['When', d.when], ['Where', d.where], ['Good to know', d.fine]].filter((q) => q[1].length), cw = (W - 68) / Math.max(1, cells.length), draw = (z) => { let g = '', y2 = 0; cells.forEach(([h, q], i) => { const x = 44 + i * cw, s = SZ.para(q, { font: 'schibsted', size: z, x, y: 38, width: cw - 22, lead: 1.24, fill: c.ink }); g += S(`M${n(x)} 0H${n(x + cw - 20)}`, c.ink, 2.5) + T(up(h), { font: 'dmmono', size: 15, track: 0.06, x, y: 24, fill: c.ink, maxW: cw - 20 }).svg + s.svg; y2 = Math.max(y2, s.y2); }); return { svg: g, y2 }; }; let z = 24, s = draw(z); while (s.y2 > H * 0.2 && z > 15) s = draw(--z); return s; };
  const words = (d, c, font, y, maxH) => { const sup = SZ.para(d.support, { font: 'schibstedm', size: 28, x: 44, y: 0, width: W - 88, lead: 1.25, fill: c.ink }), sh = d.support.length ? sup.y2 + 18 : 0, kh = d.kicker ? 36 : 0, t = SZ.rag(d.title, { font, x: 44, y: 0, width: W - 88, maxH: Math.max(100, maxH - kh - sh), maxLines: 3, maxSize: 220, lead: font === 'league' || font === 'sofia' ? 0.92 : 0.9, anchor: 'l', fill: c.ink, track: font === 'schibsted' || font === 'bricolage' ? -0.025 : 0 }), th = t.y2 - t.y1; return { svg: (kh ? T(up(d.kicker), { font: 'dmmono', size: 20, track: 0.04, x: 44, y: y + 14, fill: c.ink, maxW: W - 88 }).svg : '') + G(`translate(0 ${n(y + kh - t.y1)})`, t.svg) + (sh ? G(`translate(0 ${n(y + kh + th + 18)})`, sup.svg) : ''), h: kh + th + sh }; };
  const cuts = {
    /* a floor of paper tiles with one big drawing laid across it */
    inlay(d, c, R, font) { const f = captions(d, c), fy = H - 40 - f.y2, s = W / 4, rows = Math.max(2, Math.min(4, Math.round((H * 0.56) / s), Math.floor((fy - 190) / s))), ah = rows * s, kinds = R.art.shuffle(['q0', 'q1', 'q2', 'q3', 'up', 'dn', 'leaf', 'bars', 'dots', 'q0', 'q2']), used = []; let g = '', q = 0;
      for (let j = 0; j < rows; j++) for (let i = 0; i < 4; i++) { const away = [used[j * 4 + i - 1], used[(j - 1) * 4 + i]].filter((v, z) => v !== undefined && (z || i)), free = [0, 1, 2, 3, 4].filter((v) => !away.includes(v)), a = R.colour.pick(free); used.push(a); const over = R.colour.pick([0, 1, 2, 3, 4].filter((v) => v !== a && C.contrast(c.pal[v], c.pal[a]) > 1.15)), inner = i > 0 && i < 3 && j > 0 && j < rows - 1; g += B(i * s, j * s, s + 0.6, s + 0.6, c.pal[a]); if (!inner) g += A.clip(`M${i * s} ${j * s}h${s}v${s}h${-s}Z`, tile[kinds[q++ % kinds.length]](i * s, j * s, s, c.pal[over === undefined ? 0 : over])); }
      const kind = R.art.pick(['pluck', 'turned', 'gather', 'swell', 'stack', 'sway']), [k, rot] = { pluck: [0.92, -16], turned: [0.93, -7], gather: [0.88, 12], swell: [0.82, 18], stack: [0.86, 4], sway: [0.8, -12] }[kind]; g += edge(SZ.forms.draw(kind, c.pic, W / 2, ah * 0.505, (Math.min(ah, W * 0.8) / 400) * k, rot * R.art.r(0.8, 1.2)), 11);
      return sheet(c.bg, g + words(d, c, font, ah + 36, fy - 26 - ah - 36).svg + G(`translate(0 ${n(fy)})`, f.svg)); },
    /* two papers ripped across the foot of a close-up */
    torn(d, c, R, font) { const f = captions(d, c), fy = H - 40 - f.y2, w = words(d, c, font, 0, Math.min(H * 0.3, 360) + (d.support.length > 2 ? 60 : 0)), tear = fy - w.h - 62, slope = R.layout.r(34, 62) * (R.layout.chance(0.5) ? 1 : -1); let hi = '', lo = ''; for (let x = -20, v = 0; x <= W + 20; x += 9) { v = v * 0.86 + (R.art.f() - 0.5) * 13; const y = tear - 26 + slope * (x / W - 0.5) + v; hi += `${hi ? 'L' : 'M'}${x} ${n(y - 12 - R.art.f() * 9)}`; lo += `${lo ? 'L' : 'M'}${x} ${n(y + R.art.f() * 5)}`; }
      const side = R.layout.chance(0.5), r = W * R.layout.r(0.18, 0.25), kind = R.art.pick(['door', 'stack', 'turned', 'gather', 'swell', 'simmer']), [k, dy] = { door: [1.02, 0.56], stack: [0.98, 0.56], turned: [1.02, 0.56], gather: [1.02, 0.54], swell: [0.96, 0.56], simmer: [0.94, 0.56] }[kind], sc = Math.min((tear / 400) * k, (W / 400) * 0.86);
      let g = B(0, 0, W, tear + 80, c.sky) + A.dots([0, 0, W, tear + 60], 17, 0.785, (u, v) => 0.08 + 0.55 * v, C.shift(c.sky, -0.07)) + O(side ? W - r * 0.35 : r * 0.35, r * 0.55, r, c.sun) + edge(SZ.forms.draw(kind, c.pic, W * (side ? 0.5 : 0.53), tear * dy, sc, R.art.r(3, 8) * (side ? -1 : 1)), 12); return sheet(c.bg, g + P(hi + `V${H}H-20Z`, '#fffdf7') + P(lo + `V${H}H-20Z`, c.bg) + G(`translate(0 ${n(tear + 34)})`, w.svg) + G(`translate(0 ${n(fy)})`, f.svg)); },
  };
  /* the headline first, then one flat arch with an oversized drawing breaking out of it */
  cuts.spot = (d, c, R, font) => { const f = captions(d, c), fy = H - 40 - f.y2, foot = fy - 30, w = words(d, c, font, 48, Math.min(H * 0.34, 420)), a0 = 48 + w.h + 26, ah = foot - a0, r = Math.min(W * 0.44, ah * 0.5), rw = r * 0.86, cx = W * R.layout.r(0.48, 0.54), cy = a0 + rw + (ah - 2 * r) * 0.5, arch = `M${n(cx - rw)} ${n(foot)}V${n(cy)}A${n(rw)} ${n(rw)} 0 0 1 ${n(cx + rw)} ${n(cy)}V${n(foot)}Z`, away = c.pal.filter((v) => C.contrast(v, c.bg) > 1.25), shape = [c.sky, c.sun, ...away].find((v) => C.contrast(v, c.bg) > 1.25), rest = away.filter((v) => v !== shape);
    let g = w.svg + P(arch, shape) + A.clip(arch, A.dots([cx - rw, cy - rw, 2 * rw, foot - cy + rw], 15, 0.785, (u, v) => Math.max(0, v - 0.35) * 0.9, C.shift(shape, C.L(shape) > 0.5 ? -0.09 : 0.09))); const kinds = R.art.shuffle(['q0', 'q1', 'q2', 'q3', 'up', 'dn', 'leaf']), side = R.layout.chance(0.5), s1 = W * 0.14, s2 = W * 0.125; g += tile[kinds[0]](side ? 44 : W - 44 - s1, foot - s1 - ah * 0.08, s1, rest[0] || c.ink) + tile[kinds[1]](side ? W - 44 - s2 : 44, a0 + ah * 0.12, s2, rest[1] || rest[0] || c.ink);
    const kind = R.art.pick(['simmer', 'sway', 'swell', 'gather', 'turned', 'stack']), k = { simmer: 0.82, sway: 0.88, swell: 0.82, gather: 0.92, turned: 0.92, stack: 0.9 }[kind]; g += edge(SZ.forms.draw(kind, c.pic, cx, a0 + ah * 0.53, (Math.min(ah / 2, W * 0.42) / 200) * k, R.art.r(6, 15) * (side ? 1 : -1)), 12); return sheet(c.bg, g + G(`translate(0 ${n(fy)})`, f.svg)); };
  /* pal: the tiles, sky and sun: the torn sheet, pic: the drawing (base, shade, light, accent) */
  const pic = (base, shade, accent) => ({ base, shade, light: '#ffffff', accent }), papers = [
    { bg: '#f3ecdf', ink: K, pal: ['#f3ecdf', '#e4452c', '#f3b62f', '#2350c7', '#f5a9b8'], sky: '#f5a9b8', sun: '#e4452c', pic: pic('#f3ecdf', K, '#f3b62f') },
    { bg: '#dfe8f4', ink: '#1c2350', pal: ['#f7b8c4', '#1c2350', '#f27a54', '#f5c542', '#8fb8e8'], sky: '#8fb8e8', sun: '#f5c542', pic: pic('#f7b8c4', '#1c2350', '#f27a54') },
    { bg: '#f3ecdf', ink: '#17382c', pal: ['#fff6e2', '#17382c', '#f27a54', '#ffd45c', '#f7a9b6'], sky: '#f27a54', sun: '#ffd45c', pic: pic('#ffd45c', '#17382c', '#f7a9b6') },
    { bg: K, ink: '#f6efe0', pal: ['#f6efe0', '#7fd0c0', '#f4b82e', '#e4452c', '#3a4fc4'], sky: '#7fd0c0', sun: '#e4452c', pic: pic('#7fd0c0', K, '#f4b82e') },
    { bg: '#2350c7', ink: '#fff6e2', pal: ['#fff6e2', '#f5a9b8', '#f4b82e', '#e4452c', '#12286e'], sky: '#f4b82e', sun: '#e4452c', pic: pic('#f5a9b8', '#0f1530', '#f4b82e') },
    { bg: '#f6d9cf', ink: '#4a1022', pal: ['#fff4ea', '#c92f45', '#f4b75c', '#3c6e5c', '#4a1022'], sky: '#f4b75c', sun: '#c92f45', pic: pic('#fff4ea', '#4a1022', '#5fa58c') },
    { bg: '#143a2b', ink: '#f6ecd6', pal: ['#f6ecd6', '#ec7b3b', '#a5c4a0', '#f2c14e', '#f3a6b0'], sky: '#f3a6b0', sun: '#ec7b3b', pic: pic('#f2c14e', '#0b2219', '#a5c4a0') },
    { bg: '#e4dbf5', ink: '#241645', pal: ['#fdf8ee', '#5b36c4', '#ee6a4d', '#ffd45c', '#b79be0'], sky: '#b79be0', sun: '#ffd45c', pic: pic('#ffd9a8', '#241645', '#ee6a4d') },
  ];

  /* ---------- which layout a code gets ---------- */
  const styles = SZ.styles, streams = (seed, s) => { const q = (k) => SZ.rng(`${seed}:${s}:new-${k}`); return { pick: q('pick'), type: q('type'), layout: q('layout'), art: q('art'), colour: q('colour') }; };
  /* codes that were chosen by hand keep the layout they were chosen in */
  const kept = { headliner: ['bpyc', 'r3xy', 'vkf7', 'cusd'], cutout: ['8hcf', 'eqmp', 'pe84', 'k23s'] };
  const start = (seed, s) => { W = SZ.W; H = SZ.H; return streams(seed, s); };
  styles.sunrise = { name: 'Sunrise', palettes: styles.sunrise.palettes, make(d, _, p, seed) { const R = start(seed, 'sunrise'), kind = seed === '5wdn' ? 'daybreak' : R.pick.pick(['eclipse', 'gate', 'tide', 'daybreak', 'noon']), own = kind === 'daybreak' || kind === 'noon', set = seed === '5wdn' ? SZ.tones.pick([petalled[0]], R.colour) : tint(SZ.tones.pick(SZ.tones.now && !SZ.tones.held ? (own ? [...petalled, ...petalled.slice(1).map((q) => ({ ...q, bg: q.ink, ink: q.bg })), ...warm] : [...dusk, ...day, ...warm]) : own ? petalled : kind === 'tide' ? dusk : [...dusk, ...day], R.colour), R.colour);
    return suns[kind](d, set, own ? ['germania', 'federo'] : R.type.pick(kind === 'eclipse' ? [['limelight', 'josefin']] : kind === 'gate' ? [['limelight', 'josefin'], ['abril', 'josefin']] : [['limelight', 'josefin'], ['rozha', 'josefin'], ['abril', 'josefin']]), R.layout); } };
  const join = (name, build, share) => { const old = styles[name], make = old.make; old.make = function (d, R0, p, seed) { if (kept[name].includes(seed)) return make(d, R0, p); const R = start(seed, name); return R.pick.chance(share) ? make(d, R0, p) : build(d, R); }; };
  join('headliner', (d, R) => gigs[R.pick.pick(['bleed', 'slice', 'upright'])](d, tint(SZ.tones.pick(bills, R.colour), R.colour), R, 'schibsted'), 0.25);
  join('cutout', (d, R) => cuts[R.pick.pick(['inlay', 'torn', 'spot'])](d, tint(SZ.tones.pick(papers, R.colour), R.colour), R, R.type.pick(['schibsted', 'schibsted', 'bricolage', 'sofia', 'league'])), 0.25);
})();
