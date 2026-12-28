/* Sunrise: symmetrical suns, drawn with a compass. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, S, O, B, G } = A;
  const { up, sheet, tint, fresh } = SZ.kit;
  let W, H;
  SZ.onSheet((s) => ({ W, H } = s));

  const TAU = 6.2831853;
  const ring = (x, y, r, w, f) =>
    `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${f}" stroke-width="${n(w)}"/>`;
  const at = (cx, cy, r, a) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`,
    round = 'stroke-linejoin="round"';
  const wide = (font, s, size, track = 0) => (SZ.outline(font, s, track).w * size) / 100;
  const mid = (s, y, size, font, fill, w, track = 0) =>
    T(s, { font, size, track, x: W / 2, y, anchor: 'm', fill, maxW: w }).svg;
  const reads = (c, list, min = Math.max(3.4, SZ.clear)) => C.on(c.bg, [...list, c.ink], min);

  /* centred rows of [parts, size, font, colour, tracking, gap]; parts share a line while they fit, and long ones wrap */
  function centred(rows, w) {
    let g = '',
      y = 0;
    for (const [list, size, font, fill, track, gap] of rows) {
      const bits = list.flatMap((q) => {
        if (wide(font, q, size, track) <= w * 1.12) return [q];
        const o = [];
        let t = '';
        for (const v of q.split(' ')) {
          if (t && wide(font, t + ' ' + v, size, track) > w) {
            o.push(t);
            t = v;
          } else t = t ? t + ' ' + v : v;
        }
        return [...o, t];
      });
      const wrap = (m) => {
        const o = [];
        let l = '';
        for (const s of bits) {
          const t = l ? l + '   ·   ' + s : s;
          if (l && wide(font, t, size, track) > m) {
            o.push(l);
            l = s;
          } else l = t;
        }
        if (l) o.push(l);
        return o;
      };
      /* the narrowest width that needs no extra line keeps the lines even */
      let lines = wrap(w);
      for (let m = w * 0.95; m > w * 0.4; m *= 0.95) {
        const t = wrap(m);
        if (t.length > lines.length) break;
        lines = t;
      }
      for (const l of lines) {
        y += SZ.capH(font, size);
        g += mid(l, y, size, font, fill, w, track);
        y += gap;
      }
    }
    return { svg: g, y };
  }
  const facts = (d, c, sf, w, more = []) => {
    const b = reads(c, [c.b]),
      t = sf === 'josefin' ? 0.06 : 0.025;
    return centred(
      [
        [more, 27, sf, b, 0.02, 24],
        [d.when.map(up), 37, sf, c.ink, t, 24],
        [d.where.map(up), 28, sf, sf === 'federo' ? c.ink : b, t, 21],
        [d.fine.map(up), 23, sf, sf === 'federo' ? reads(c, [c.a]) : c.ink, t, 15],
      ],
      w,
    );
  };
  /* sets a block in the space between two heights, smaller if it must be */
  const place = (b, y1, y2) => {
    const k = Math.min(1, (y2 - y1) / Math.max(1, b.y));
    return G(
      `translate(${n((W / 2) * (1 - k))} ${n(y1 + (y2 - y1 - b.y * k) / 2)}) scale(${n(k * 1000) / 1000})`,
      b.svg,
    );
  };
  /* the words that go inside a disc, and whatever has to sit below it instead */
  const fits = (d, sf, r) =>
    d.support.length <= 2 && d.support.every((s) => wide(sf, s, 28, 0.02) < r * 1.75);
  function inDisc(d, font, sf, cy, r, col, small) {
    const roomy = fits(d, sf, r),
      sup = roomy ? d.support : [],
      kh = d.kicker ? 46 : 0,
      x = W / 2;
    const t = SZ.rag(d.title, {
        font,
        x,
        y: 0,
        width: r * 1.62,
        maxH: r * (sup.length ? 0.92 : 1.05),
        maxLines: 3,
        maxSize: 180,
        lead: font === 'germania' ? 0.84 : 0.92,
        anchor: 'm',
        fill: col,
      }),
      th = t.y2 - t.y1;
    let y = cy - (kh + th + sup.length * 36) / 2,
      g = '';
    const chord = (yy) => 2 * Math.sqrt(Math.max(1, r * r - (yy - cy) ** 2)) - 56;
    if (kh) {
      g += mid(d.kicker, y + 20, 27, sf, small, chord(y), 0.02);
      y += kh;
    }
    g += G(`translate(0 ${n(y - t.y1)})`, t.svg);
    y += th + 40;
    for (const s of sup) {
      g += mid(s, y, 28, sf, small, chord(y), 0.02);
      y += 36;
    }
    return { svg: g, more: roomy ? [] : d.support };
  }
  const petals = (cx, cy, r, len, k, f, w = 1, phase = 0) => {
    let s = '';
    const st = TAU / k;
    for (let i = 0; i < k; i++) {
      const a = -Math.PI / 2 + (i + phase) * st,
        h = (st / 2) * w;
      s += `M${at(cx, cy, r, a - h)}Q${at(cx, cy, r + len * 0.62, a - h * 0.95)} ${at(cx, cy, r + len, a)}Q${at(cx, cy, r + len * 0.62, a + h * 0.95)} ${at(cx, cy, r, a + h)}Z`;
    }
    return P(s, f);
  };
  /* rays spread evenly from angle a0 over a sweep, thin at the root */
  const rays = (cx, cy, r0, r1, k, w, f, phase = 0.5, a0 = Math.PI, sweep = Math.PI) => {
    let s = '';
    for (let i = 0; i < k; i++) {
      const a = a0 + ((i + phase) / k) * sweep;
      s += `M${at(cx, cy, r0, a - w * 0.3)}L${at(cx, cy, r1, a - w)}L${at(cx, cy, r1, a + w)}L${at(cx, cy, r0, a + w * 0.3)}Z`;
    }
    return P(s, f);
  };
  /* ringed scallops piled in rows on a flat base, widest row first */
  const pile = (cx, y0, r, rows, c) => {
    let g = '';
    for (let j = rows.length - 1; j >= 0; j--)
      for (let i = 0; i < rows[j]; i++) {
        const x = cx + (i - (rows[j] - 1) / 2) * r * 2,
          y = y0 - j * r * 0.98;
        g +=
          O(x, y, r * 1.02, c.bg) +
          [0.87, 0.57].map((q) => ring(x, y, r * q, r * 0.15, c.a)).join('') +
          O(x, y, r * 0.34, c.a);
      }
    return A.clip(`M-20 -20H${W + 20}V${n(y0)}H-20Z`, g);
  };
  const halo = (svg, bg, w) =>
    svg.replace(/<path d="([^"]+)" fill="[^"]+"\/>/g, (m, q) => S(q, bg, w, round)) + svg;
  const frame = (f) => S(`M12 12H${W - 12}V${H - 12}H12Z`, f, 24);
  const far = () => Math.hypot(W, H);

  const suns = {
    /* needles of light round a dark disc that holds the words */
    eclipse(d, c, [font, sf], R, v) {
      const probe = facts(d, c, sf, W - 120, fits(d, sf, W * 0.32) ? [] : d.support).y,
        ph = Math.min(H * 0.4, Math.max(probe ? 232 : 0, probe ? probe + 100 : 0)),
        base = H - ph,
        cx = W / 2,
        cy = probe ? base * 0.4835 : H / 2,
        r = Math.min(W * 0.325, base * 0.302),
        N = v.of(144, 96, 200, 60),
        long = [1, 0.52, 0.66, 0.52, 0.82, 0.52, 0.66, 0.52];
      let g = '';
      const thin = (0.0185 * 144) / N;
      const needles = (len, f, phase) => {
        let s = '';
        for (let i = 0; i < N; i++) {
          const a = ((i + phase) / N) * TAU - Math.PI / 2;
          s += `M${at(cx, cy, r + 46, a - thin)}L${at(cx, cy, r + 46 + len(i), a)}L${at(cx, cy, r + 46, a + thin)}Z`;
        }
        return P(s, f);
      };
      g +=
        needles((i) => Math.max(800, far() * 0.62) * long[i % long.length], c.a, 0) +
        needles((i) => 250 * (i % 2 ? 0.72 : 1), c.b, 0.5);
      let beads = '';
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * TAU;
        beads += A.cd(cx + (r + 32) * Math.cos(a), cy + (r + 32) * Math.sin(a), i % 2 ? 4 : 8);
      }
      g +=
        O(cx, cy, r + 50, c.bg) +
        P(beads, c.b) +
        ring(cx, cy, r + 9.5, 9, c.a) +
        ring(cx, cy, r - 4.5, 3, c.a);
      const w = inDisc(d, font, sf, cy, r, c.ink, reads(c, [c.b]));
      g += w.svg;
      if (!probe && !w.more.length) return sheet(c.bg, g);
      /* the words below stand on a stepped plinth */
      const b = probe ? base : H - 150,
        u = W / 900;
      let st = '',
        ln = '';
      for (let i = 0; i < 4; i++) {
        const x = (250 + i * 66) * u,
          y = b - 48 + i * 16;
        st += `M${n(cx - x)} ${n(y)}H${n(cx + x)}V${H + 9}H${n(cx - x)}Z`;
        ln += `M${n(cx - x - 66 * u)} ${n(y + 16)}H${n(cx - x)}V${n(y)}M${n(cx + x + 66 * u)} ${n(y + 16)}H${n(cx + x)}V${n(y)}`;
      }
      return sheet(
        c.bg,
        g +
          P(st + `M0 ${n(b + 16)}H${W}V${H + 9}H0Z`, c.bg) +
          S(`M${n(cx - 250 * u)} ${n(b - 48)}H${n(cx + 250 * u)}` + ln, c.a, 5) +
          place(facts(d, c, sf, W - 120, w.more), b + 8, H - 38),
      );
    },
    /* nested arches open onto a sun */
    gate(d, c, [font, sf], R, v) {
      const cx = W / 2,
        base = Math.round(H * 0.575),
        Ro = Math.min(W / 2, base - 66),
        leg = Math.max(12, base - 50 - Ro),
        y0 = base - leg,
        K = v.of(9, 5, 13),
        pitch = (34 * Ro * 9) / (450 * K);
      let g = '';
      for (let i = 0; i < K; i++) {
        const r = Ro - i * pitch,
          f = i % 2 ? c.bg : [c.a, c.b, c.d][(i / 2) % 3];
        g += P(
          `M${n(cx - r)} ${base}V${n(y0 + i * 2)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r)} ${n(y0 + i * 2)}V${base}Z`,
          f,
        );
      }
      const r = Ro - K * pitch + 8,
        win = `M${n(cx - r)} ${base}V${n(y0 + 18)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r)} ${n(y0 + 18)}V${base}Z`,
        q = r / 152;
      let ray = '';
      for (let i = 0; i < 30; i++) {
        const a = Math.PI + (i / 30) * Math.PI;
        ray += `M${n(cx)} ${base}L${at(cx, base, 900, a)}L${at(cx, base, 900, a + Math.PI / 60)}Z`;
      }
      g +=
        A.clip(
          win,
          B(cx - r, y0 - r, 2 * r, leg + r + 30, c.d) +
            P(ray, c.b) +
            O(cx, base, 92 * q, c.d) +
            O(cx, base, 78 * q, c.a),
        ) +
        B(0, base, W, 12, c.a) +
        B(0, base + 20, W, 5, c.a) +
        B(0, base + 32, W, 2.4, c.a);
      if (v.free ? v.f() < 0.5 : R.minor.chance(0.3)) {
        let co = '';
        for (let i = 0; i < 7; i++) {
          const v = 18 + i * 17;
          co += `M0 ${v}A${v} ${v} 0 0 0 ${v} 0M${W} ${v}A${v} ${v} 0 0 1 ${W - v} 0`;
        }
        g += S(co, c.a, 5);
      }
      const f = facts(d, c, sf, W - 110, d.support),
        room = H - 34 - (base + 68),
        kh = d.kicker ? 38 : 0,
        b = reads(c, [c.b]),
        t = SZ.rag(d.title, {
          font,
          x: cx,
          y: 0,
          width: W - 100,
          maxH: Math.max(room * 0.36, Math.min(room * 0.62, room - kh - f.y - 30)),
          maxLines: 3,
          maxSize: 190,
          lead: 0.9,
          anchor: 'm',
          fill: c.ink,
        }),
        th = t.y2 - t.y1;
      let y = base + 68;
      if (kh) {
        g += mid(up(d.kicker), y + 14, 25, sf, b, W - 200, 0.12);
        y += kh;
      }
      g += G(`translate(0 ${n(y - t.y1)})`, t.svg);
      y += th + 30;
      return sheet(c.bg, g + (f.y ? place(f, y, H - 34) : ''));
    },
    /* a banded sun setting into a sea of scales that grow towards you */
    tide(d, c, [font, sf], R, v) {
      const cx = W / 2,
        hz = Math.round(H * 0.637),
        r = Math.min(256, hz * 0.335, W * 0.285),
        two = d.support.length <= 2,
        sup = two ? d.support : [],
        b = reads(c, [c.b]),
        sky = C.mix(c.bg, c.a, 0.13),
        waves = v.of(1, 1.6, 0.7),
        beams = v.of(48, 24, 80);
      let s = '',
        g = '';
      for (let i = 0; i < beams; i++) {
        const a = Math.PI + ((i + 0.5) / beams) * Math.PI,
          e = ([0.026, 0.006, 0.013, 0.006][i % 4] * 48) / beams,
          q = far() * 1.1;
        s += `M${at(cx, hz, r + 30, a - e * 0.5)}L${at(cx, hz, q, a - e)}L${at(cx, hz, q, a + e)}L${at(cx, hz, r + 30, a + e * 0.5)}Z`;
      }
      g += P(s, sky) + O(cx, hz, r + 26, c.bg) + O(cx, hz, r, c.a);
      for (let i = 0; i < 9; i++)
        g += B(cx - r - 2, hz - ((26 + i * 22) * r) / 256, 2 * r + 4, ((15 - i * 1.5) * r) / 256, c.bg);
      g += ring(cx, hz, r + 14, 5, c.b) + B(0, hz, W, H, c.bg);
      let y = hz + 14,
        q = 30 * waves,
        row = 0,
        sea = '';
      while (y < H + 150) {
        const st = q * 2;
        for (let x = cx - Math.ceil(cx / st + 1) * st + (row % 2 ? 0 : q); x < W + q; x += st)
          sea +=
            O(x, y + q * 0.55, q, c.bg) +
            [1, 0.76, 0.52]
              .map((v, i) =>
                ring(x, y + q * 0.55, q * (v - 0.05), q * (0.12 - i * 0.015), i === 1 ? c.b : c.a),
              )
              .join('') +
            O(x, y + q * 0.55, q * 0.28, c.b);
        y += q * 0.56;
        q *= 1.13;
        row++;
      }
      g += A.clip(`M0 ${hz}H${W}V${H}H0Z`, sea) + B(0, hz - 4, W, 8, c.a);
      let ty = 70;
      if (d.kicker) {
        g += halo(mid(up(d.kicker), ty + 18, 27, sf, b, W - 140, 0.12), c.bg, 22);
        ty += 50;
      }
      const t = SZ.stack(d.title, {
          font,
          x: 64,
          y: 0,
          width: W - 128,
          maxH: Math.max(130, hz - r - 44 - ty - (sup.length ? 22 + sup.length * 40 : 0)),
          maxLines: 3,
          gap: 20,
          ratio: 1.7,
          fill: c.ink,
        }),
        dx = (W - (t.x2 - t.x1)) / 2 - t.x1;
      g += G(`translate(${n(dx)} ${ty})`, halo(t.svg, c.bg, 26));
      let sy = ty + t.y2 + 46;
      for (const v of sup) {
        g += halo(mid(v, sy, 31, sf, b, W - 140, 0.02), c.bg, 20);
        sy += 40;
      }
      /* the facts are held in a stepped panel */
      const f = facts(d, c, sf, W - 250, two ? [] : d.support);
      if (!f.y) return sheet(c.bg, g);
      const ph = Math.min(H - 56 - hz - 26, f.y + 62),
        py = H - 56 - ph,
        px = 90,
        pw = W - 180,
        k = 16,
        step = (v) =>
          `M${px + v + k} ${n(py + v)}H${px + pw - v - k}v${k}h${k}V${n(py + ph - v - k)}h${-k}v${k}H${px + v + k}v${-k}h${-k}V${n(py + v + k)}h${k}Z`;
      return sheet(
        c.bg,
        g + P(step(-9), c.a) + P(step(0), c.bg) + S(step(9), c.a, 2) + place(f, py + 34, py + ph - 24),
      );
    },
    /* a low sun edged with petals, and clouds either side */
    daybreak(d, c, [font, sf], R, v) {
      const cx = W / 2,
        r = W * 0.4556,
        probe = facts(d, c, sf, W * 0.61),
        rise = Math.max(408, Math.min(H * 0.42, probe.y + 200)),
        cy = H + r - rise,
        b = reads(c, [c.b, c.a]),
        u = W / 900,
        cl = cy - r - 50;
      const K = v.of(56, 32, 84),
        beams = v.of(25, 13, 41);
      let g =
        rays(cx, cy, r, far() * 1.4, beams, (0.0085 * 25) / beams, c.ink) +
        rays(cx, cy, r, far() * 1.4, beams - 1, 0.0035, c.a);
      const rows = v.of([4, 3, 2, 1], [4, 3], [3, 2, 1]);
      for (const s of [-1, 1])
        g += pile(cx + s * 254 * u, cl, 42 * u, rows, c) + B(cx + s * 254 * u - 172 * u, cl, 344 * u, 6, c.a);
      g +=
        O(cx, cy, r + 62, c.bg) +
        petals(cx, cy, r + 16, 104, K, c.bg, 1.25) +
        petals(cx, cy, r + 16, 88, K, c.ink, 0.92) +
        petals(cx, cy, r + 16, 46, K, c.a, 0.5, 0.5) +
        O(cx, cy, r + 22, c.ink) +
        O(cx, cy, r, c.bg) +
        ring(cx, cy, r - 16, 4, c.a);
      const top = 92,
        end = cl - 168 * u,
        long = d.support.length > 2,
        sup = long ? [] : d.support,
        kh = d.kicker ? 56 : 0,
        t = SZ.rag(d.title, {
          font,
          x: cx,
          y: 0,
          width: W - 170,
          maxH: Math.max(110, end - top - kh - sup.length * 42 - 20),
          maxLines: 4,
          maxSize: 210,
          lead: 0.84,
          anchor: 'm',
          fill: c.ink,
        }),
        y = top + Math.max(0, (end - top - kh - (t.y2 - t.y1) - sup.length * 42) * 0.3);
      let small = '';
      if (kh) small += mid(d.kicker, y + 22, 33, sf, b, W - 160);
      sup.forEach((s, i) => {
        small += mid(s, y + kh + t.y2 - t.y1 + 48 + i * 42, 35, sf, b, W - 130);
      });
      return sheet(
        c.bg,
        g +
          G(`translate(0 ${n(y + kh - t.y1)})`, halo(t.svg, c.bg, 52)) +
          halo(small, c.bg, 34) +
          place(facts(d, c, sf, W * 0.61, long ? d.support : []), cy - r + 100, H - 50) +
          frame(c.ink),
      );
    },
    /* a pale disc ringed with petals holds the words above a bank of cloud */
    noon(d, c, [font, sf], R, v) {
      const cx = W / 2,
        probe = facts(d, c, sf, W * 0.76, fits(d, sf, W * 0.29) ? [] : d.support).y,
        fh = Math.min(H * 0.3, probe),
        top = H - 58 - fh,
        line = probe ? top - 40 : H - 110,
        r = Math.min(W * 0.298, (line - 24) * 0.3045),
        cy = 24 + (line - 24) * 0.4745;
      const K = v.of(44, 26, 64),
        beams = v.of(20, 12, 36),
        rows = v.of(
          [
            [5, 3, 1],
            [6, 4, 2],
          ],
          [[5, 4], [6]],
          [
            [4, 3, 2, 1],
            [4, 3],
          ],
        );
      let g =
          rays(cx, cy, r, far(), beams, (0.012 * 20) / beams, c.ink, 0.5, 0, TAU) +
          rays(cx, cy, r, far(), beams, 0.0035, c.ink, 0, 0, TAU),
        k = r / 268;
      g +=
        O(cx, cy, r + 118 * k, c.bg) +
        petals(cx, cy, r + 26 * k, 92 * k, K, c.ink, 0.9) +
        petals(cx, cy, r + 26 * k, 50 * k, K, c.a, 0.5, 0.5) +
        O(cx, cy, r + 30 * k, c.bg) +
        O(cx, cy, r + 20 * k, c.a) +
        O(cx, cy, r + 12 * k, c.bg) +
        O(cx, cy, r, c.ink);
      const w = inDisc(d, font, sf, cy, r, c.bg, C.on(c.ink, [C.mix(c.a, c.bg, 0.35), c.bg], 4.5));
      g += w.svg + B(0, line, W, H, c.bg);
      const u = W / 900;
      for (const s of [-1, 1]) g += pile(cx + s * 338 * u, line, 38 * u, rows[0], c);
      g += pile(cx, line, 38 * u, rows[1], c) + B(0, line, W, 7, c.a);
      const f = facts(d, c, sf, W * 0.76, w.more);
      return sheet(c.bg, g + (f.y ? place(f, line + 34, H - 50) : '') + frame(c.ink));
    },
  };
  const dusk = [
      { bg: '#17122b', ink: '#fbf0dc', a: '#f0b24a', b: '#ee6a4c', d: '#33285c' },
      { bg: '#0f3d3e', ink: '#fbf0dc', a: '#f2c14e', b: '#f08a6c', d: '#0a2a2c' },
      { bg: '#8f1d2c', ink: '#fdf1e0', a: '#f6b93f', b: '#ffd9a8', d: '#5f0f1c' },
      { bg: '#17265c', ink: '#fff6e6', a: '#ff7a59', b: '#ffd0a6', d: '#0e1840' },
      { bg: '#191a1f', ink: '#f7efe0', a: '#e9dcc0', b: '#e2583e', d: '#2c4bd0' },
      { bg: '#3a1747', ink: '#fdebd3', a: '#f5a13c', b: '#f08bab', d: '#260b31' },
      { bg: '#193a27', ink: '#f8ebd5', a: '#ef783e', b: '#f7b98a', d: '#0f2618' },
      { bg: '#5a2413', ink: '#fdeed6', a: '#f2a93b', b: '#f3c9a0', d: '#38130a' },
    ],
    day = [
      { bg: '#f4e6cf', ink: '#20234a', a: '#20234a', b: '#d8452e', d: '#e9a23b' },
      { bg: '#f6d3c6', ink: '#4a1226', a: '#4a1226', b: '#c7341f', d: '#e88a5a' },
      { bg: '#d3e8da', ink: '#14342f', a: '#14342f', b: '#d9482b', d: '#5fa58c' },
    ];
  /* only for chosen colours, so that a mid-tone can lead too */
  const warm = [
    { bg: '#e2653f', ink: '#fff3df', a: '#fff3df', b: '#ffd45c', d: '#8f2a1c' },
    { bg: '#eeb13a', ink: '#2a1420', a: '#2a1420', b: '#8f2a1c', d: '#d8652e' },
  ];
  const petalled = [
    { bg: '#193a27', ink: '#f8ebd5', a: '#ef783e', b: '#ef783e' },
    { bg: '#193a27', ink: '#f8ebd5', a: '#ef783e', b: '#ef783e' },
    { bg: '#1c2350', ink: '#f8ebd5', a: '#f0913c', b: '#f0913c' },
    { bg: '#6e1a22', ink: '#f9e7cb', a: '#f0a23a', b: '#f0a23a' },
    { bg: '#10454a', ink: '#f8ecd6', a: '#f28a5e', b: '#f28a5e' },
    { bg: '#3d1a45', ink: '#fae6cd', a: '#f0895a', b: '#f0895a' },
  ];

  /* the drawing a plain code gets, or one of its variations once other graphics are asked for */
  const plan = (R, names) => {
    const took = [];
    const v = {
      free: R.free,
      f: R.f,
      of: (...l) => {
        const i = R.free ? Math.floor(R.f() * l.length) : 0;
        took.push(i);
        SZ.note('art', names[took[0]], took);
        return l[i];
      },
    };
    return v;
  };

  SZ.styles.sunrise = {
    name: 'Sunrise',
    palettes: ['forest', 'midnight', 'oxblood', 'lagoon', 'plum', 'pine', 'ultramarine', 'tomato', 'clay'],
    make(d, _, p, cast) {
      /* the colours and the typeface come from the sun their own seed belongs to, so a new sun keeps them */
      const R = fresh(cast),
        sun = (seed) =>
          seed === '5wdn'
            ? 'daybreak'
            : SZ.rng(`${seed}:sunrise:new-pick`).pick(['eclipse', 'gate', 'tide', 'daybreak', 'noon']),
        petal = (k) => k === 'daybreak' || k === 'noon',
        kind = sun(cast.seed('layout')),
        hue = sun(cast.seed('colour')),
        own = petal(hue),
        set =
          cast.seed('colour') === '5wdn'
            ? SZ.tones.pick([petalled[0]], R.colour)
            : tint(
                SZ.tones.pick(
                  SZ.tones.now && !SZ.tones.held
                    ? own
                      ? [
                          ...petalled,
                          ...petalled.slice(1).map((q) => ({ ...q, bg: q.ink, ink: q.bg })),
                          ...warm,
                        ]
                      : [...dusk, ...day, ...warm]
                    : own
                      ? petalled
                      : hue === 'tide'
                        ? dusk
                        : [...dusk, ...day],
                  R.colour,
                ),
                R.colour,
              );
      const all = [
          ['limelight', 'josefin'],
          ['rozha', 'josefin'],
          ['abril', 'josefin'],
          ['germania', 'federo'],
        ],
        home = sun(cast.base),
        first = petal(home)
          ? all[3]
          : R.type.pick(
              home === 'eclipse' ? all.slice(0, 1) : home === 'gate' ? [all[0], all[2]] : all.slice(0, 3),
            ),
        pair = all.find((f) => f[0] === cast.wish) || first;
      cast.faces = all.map((f) => f[0]);
      cast.face = pair[0];
      SZ.note(
        'layout',
        {
          eclipse: 'Words inside the sun',
          gate: 'Arches',
          tide: 'Sun over the sea',
          daybreak: 'Low sun',
          noon: 'High sun',
        }[kind],
      );
      return suns[kind](
        d,
        { d: Array.isArray(set) ? set[0] : C.shift(set.bg, C.L(set.bg) > 0.5 ? 0.06 : -0.07), ...set },
        pair,
        R.layout,
        plan(
          R.art,
          {
            eclipse: ['Rays', 'Bold rays', 'Fine rays', 'Very bold rays'],
            gate: ['Arches', 'Wide arches', 'Fine arches'],
            tide: ['Waves', 'Big waves', 'Small waves'],
            daybreak: ['Petals', 'Wide petals', 'Fine petals'],
            noon: ['Petals', 'Wide petals', 'Fine petals'],
          }[kind],
        ),
      );
    },
  };
})();
