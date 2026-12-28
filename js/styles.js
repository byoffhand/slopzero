/* The poster styles. Each takes the sorted text and a seed, and returns finished SVG. */
(function () {
  const SZ = window.SZ, C = SZ.colour, A = SZ.art, n = SZ.n, { P, S, O, B, G } = A;
  /* the sheet. X is the width beyond a standard poster, Y the share of its height */
  let W = 900, H = 1200, X = 0, Y = 1;
  const styles = (SZ.styles = {});
  const up = (s) => s.toUpperCase();
  const T = SZ.text;
  const lines = (d) => ({ when: d.when || [], where: d.where || [], fine: d.fine || [], support: d.support || [] });
  /* words joined by a drawn ornament instead of a typed bullet */
  function row(parts, o) {
    parts = parts.filter(Boolean); const gap = o.gap || o.size * 0.95; let size = o.size;
    /* text that would shrink too far breaks onto more lines instead */
    if (o.wrap) { const w = (l) => l.reduce((t, p) => t + SZ.outline(o.font, p, o.track || 0).w * o.size * 0.86 / 100, 0) + (l.length - 1) * gap * 0.86;
      if (w(parts) > o.maxW * 1.12) { const bits = parts.flatMap((p) => { if (w([p]) <= o.maxW * 1.12) return [[p]]; const q = []; let l = ''; for (const v of p.split(' ')) { if (l && w([l + ' ' + v]) > o.maxW) { q.push(l); l = v; } else l = l ? l + ' ' + v : v; } return [...q, l].map((v) => [v, 1]); }), rows = []; for (const [p, alone] of bits) { const l = rows[rows.length - 1]; if (l && !alone && !l.alone && w([...l, p]) <= o.maxW) l.push(p); else { const r = [p]; r.alone = alone; rows.push(r); } }
        let y = o.y, svg = '', y2 = y; for (const l of rows) { const r = row(l, { ...o, wrap: false, size: o.size * 0.86, gap: gap * 0.86, y }); svg += r.svg; y2 = r.y2; y += o.size * 1.06; } return { svg, size: o.size * 0.86, y2, extra: (rows.length - 1) * o.size * 1.06 }; } }
    const meas = (s) => parts.reduce((t, p) => t + SZ.outline(o.font, p, o.track || 0).w * s / 100, 0) + (parts.length - 1) * gap * (s / o.size);
    if (meas(size) > o.maxW) size *= o.maxW / meas(size);
    let x = o.anchor === 'm' ? o.x - meas(size) / 2 : o.anchor === 'r' ? o.x - meas(size) : o.x, svg = '', y2 = o.y; const g = gap * (size / o.size), ch = SZ.capH(o.font, size);
    parts.forEach((p, i) => { const t = T(p, { ...o, anchor: 'l', size, x, y: o.y, maxW: 0 }); svg += t.svg; x = t.x2; y2 = Math.max(y2, t.y2); if (i < parts.length - 1) { svg += o.mark ? o.mark(x + g / 2, o.y - ch / 2, ch) : O(x + g / 2, o.y - ch / 2, ch * 0.13, o.sep || o.fill); x += g; } });
    return { svg, size, y2 };
  }
  const starMark = (col, k, inner) => (x, y, h) => P(A.star(h * 0.36, k || 4, inner || 0.36), col, `transform="translate(${n(x)} ${n(y)})"`);
  const wrapSvg = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;
  const longest = (s) => Math.max(...s.split(/\s+/).map((w) => w.length));

  /* one shared text size for a row of columns, so no column shrinks on its own */
  const cellSize = (cells, font, size, width) => Math.max(size * 0.78, Math.min(size, ...cells.flat().map((s) => (width / SZ.outline(font, s, 0).w) * 100).filter((v) => v > size * 0.78)));
  const warm = (l) => l.slice().sort((x, y) => C.lab(y)[2] - C.lab(x)[2]);

  /* 1. Engraved: decorative lettering, leafy ornament and a cut-paper landscape */
  /* no holiday scenes behind a solemn message */
  const views = (l) => (SZ.still ? l.filter((k) => !['tropics', 'city', 'camp', 'desert', 'harbour'].includes(k)) : l);
  styles.engraved = { name: 'Engraved', palettes: ['meadow', 'mint', 'sky', 'rosewood', 'linen', 'mustard', 'lilac', 'brick'], make(d, R, p) {
    const L = lines(d), type = R.type.pick([['germania', 'federo'], ['germania', 'federo'], ['germania', 'marcellus'], ['germania', 'josefin']]), k = R.layout.i(0, 2);
    const turn = p.isDark && (!SZ.tones.now || SZ.tones.held), night = p.isDark && !turn, ink = turn ? p.light : p.dark, bg = turn ? p.light : p.bg, acc = turn ? p.bg : night ? C.on(bg, [p.a, p.c, p.b, p.light].filter((c) => C.L(c) > C.L(bg)), 3.4) : C.on(bg, [p.a, p.c, p.ink], 2.6), inkT = C.on(bg, [turn ? p.dark : p.ink, p.dark], night ? 4.1 : 6);
    let g = '', y = 128;
    if (d.kicker) { const t = T(d.kicker, { font: type[1], size: 27, x: W / 2, y: y, anchor: 'm', maxW: 560 + X, track: 0.03 }); g += P(t.d, inkT); y += 30; }
    g += G(`translate(${W / 2} ${y + 40})`, A.bough(R.layout.r(330, 420), inkT, acc, k)); y += 84; const side = R.layout.f(), flip = side > 0.4 && side < 0.75;
    const t = SZ.rag(d.title, { font: type[0], x: W / 2, y, width: 740 + X, maxH: 250 * Y, maxLines: 2, maxSize: 190 * Math.max(1, Y), lead: 0.86, anchor: 'm', fill: inkT }); g += t.svg; y = t.y2 + 34;
    if (L.support.length) { const s = row(L.support, { font: type[1], size: 39, wrap: true, x: W / 2, y: y + 28, anchor: 'm', maxW: 700 + X, fill: acc, sep: acc }); g += s.svg; y = s.y2 + 26; }
    if (L.when.length) { const s = row(L.when, { font: type[1], size: 40, x: W / 2, y: y + 28, anchor: 'm', maxW: 700 + X, fill: C.on(bg, [acc, inkT], 3), mark: starMark(inkT) }); g += s.svg; y = s.y2 + 14; }
    if (L.where.length) { const s = row(L.where, { font: type[1], size: 32, wrap: true, x: W / 2, y: y + 27, anchor: 'm', maxW: 690 + X, fill: inkT, mark: starMark(acc) }); g += s.svg; y = s.y2 + 10; }
    if (L.fine.length) { const s = row(L.fine, { font: type[1], size: 26, wrap: true, x: W / 2, y: y + 24, anchor: 'm', maxW: 660 + X, fill: inkT, mark: starMark(acc) }); g += s.svg; y = s.y2 + 12; }
    if (!flip) g += G(`translate(${W / 2} ${y + 26})`, A.divider(190, acc)); const top = flip ? 28 : Math.max(y + 50, 520 * Math.min(1, Y)), sh = flip ? H - 28 - (y - 78) - 48 : H - 28 - top;
    /* on a dark sheet the scene gets a bright sky of its own, and the sheet's colour draws the land */
    const sky = night ? C.on(bg, [p.a, p.c, p.b, p.light].filter((c) => c !== acc), 2.6) : bg, line = night ? inkT : C.on(bg, [p.dark], 6);
    const pale = C.L(sky) > 0.93 ? p.b : '#fffdf6', deep = night ? bg : C.on(bg, [p.dark], 6), mid0 = C.L(acc) < 0.75 ? acc : C.shift(acc, -0.15), mid = C.contrast(mid0, deep) < 1.9 ? C.mix(p.a, deep, 0.25) : mid0;
    const kind = R.art.pick(views(A.views.framed)), win = night || flip || kind === 'forest' || kind === 'tropics', drop = flip ? 30 : win ? 34 : 0, side2 = win ? 58 : 28, scene = A.scene(kind, R.art, side2, top + drop, W - 2 * side2, sh - drop - (win && !flip ? 28 : 0), { sky, far: C.mix(mid, sky, 0.35), mid, dark: deep, light: C.contrast(pale, sky) > 1.08 ? pale : C.mix(sky, '#ffffff', 0.7), sun: C.on(sky, warm([p.c, p.a, p.b].filter((c) => c !== (night ? sky : acc) && C.contrast(c, mid) > 1.25 && (!night || C.L(c) > 0.42))).concat(night ? p.light : p.b), 1.3) }, { sun: true, guest: d.topics.includes('cat') ? 'cat' : null });
    /* an open scene settles into the corners of the frame; one with tall trees, or at the top of the sheet, sits in a window of its own */
    const q = win ? 62 : 46, b2 = flip ? 28 + sh : H - q, c = [win ? 24 : 27, win ? 13 : 16, 0][k], cut = (dx, dy) => (k === 1 ? `h${dx * c}v${dy * c}h${dx * c}v${dy * c}` : `l${dx * c} ${dy * c}`), e = k === 1 ? 2 * c : c, y1 = flip ? q : top + 6;
    const pane = !win ? `M46 46H${W - 46}V${H - 46 - e}${k === 1 ? `h${-c}v${c}h${-c}v${c}` : cut(-1, 1)}H${46 + e}${k === 1 ? `v${-c}h${-c}v${-c}h${-c}` : cut(-1, -1)}Z` : (flip ? `M${q + e} ${q}H${W - q - e}${k === 1 ? `v${c}h${c}v${c}h${c}` : cut(1, 1)}` : `M${q} ${n(y1 + 96)}A${W / 2 - q} 96 0 0 1 ${W - q} ${n(y1 + 96)}`) + `V${n(b2 - e)}${k === 1 ? `h${-c}v${c}h${-c}v${c}` : cut(-1, 1)}H${q + e}${k === 1 ? `v${-c}h${-c}v${-c}h${-c}` : cut(-1, -1)}${flip ? `V${q + e}${k === 1 ? `h${c}v${-c}h${c}v${-c}` : cut(1, -1)}` : ''}Z`;
    return wrapSvg(bg, A.clip(pane, (win ? B(0, 0, W, H, sky) : '') + scene) + (win ? S(pane, line, 5, 'stroke-linejoin="round"') : '') + A.frame(28, line, k) + (flip ? G(`translate(0 ${n(28 + sh - 78 + 6)})`, g) : g));
  } };

  /* 2. Sunrise: tapering rays, a ringed sun and scalloped clouds in three inks */
  styles.sunrise = { name: 'Sunrise', palettes: ['forest', 'midnight', 'oxblood', 'lagoon', 'plum', 'pine', 'ultramarine', 'tomato', 'clay'], make(d, R, p) {
    const L = lines(d), bg = p.isDark ? p.bg : p.dark, pale = p.light, acc = C.on(bg, [p.a, p.b, p.c], 3.6); const [tf, sf] = R.type.pick([['rozha', 'marcellus'], ['chango', 'barlow'], ['limelight', 'josefin'], ['germania', 'federo'], ['abril', 'josefin'], ['caprasimo', 'barlow']]);
    const right = R.layout.chance(0.6), cx = W * (right ? R.layout.r(0.4, 0.5) : R.layout.r(0.5, 0.6)), r = R.layout.r(400, 450), cy = H + r - R.layout.r(395, 425);
    let g = '', rays = ''; const REACH = 1700 * Math.max(1, Y), N = R.layout.i(15, 21); const off = R.layout.f();
    for (let i = 0; i < N; i++) { const a = -Math.PI + ((i + off) / N) * Math.PI; const e = i % 2 ? 0.0035 : 0.0016; rays += `M${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}L${n(cx + REACH * Math.cos(a - e))} ${n(cy + REACH * Math.sin(a - e))}L${n(cx + REACH * Math.cos(a + e))} ${n(cy + REACH * Math.sin(a + e))}Z`; }
    g += P(rays, pale);
    const title = SZ.rag(d.title, { font: tf, x: right ? W - 90 : 90, y: 190, width: 600 + X, maxH: 330 * Y, maxLines: 4, maxSize: 158 * Math.max(1, Y), lead: tf === 'abril' || tf === 'caprasimo' ? 0.95 : 0.84, anchor: 'l', fill: pale });
    const tx = right ? W - 90 - (title.x2 - title.x1) : 90, dx = tx - title.x1; const ty = 190;
    let head = G(`translate(${n(dx)} 0)`, title.svg), hb = title.y2;
    if (d.kicker) head += T(d.kicker, { font: sf, size: 30, x: tx, y: ty - 26, fill: acc, maxW: W - tx - 80 }).svg;
    if (L.support.length) { const s = SZ.para(L.support, { font: sf, size: 34, x: tx, y: hb + 26, width: Math.max(320, W - tx - 80), lead: 1.25, fill: acc }); head += s.svg; hb = s.y2; }
    /* clouds are overlapping rows of ringed scallops on a flat base */
    const bank = (x0, y0, w, s) => { const rr = 31 * s, k = Math.max(2, Math.round(w / (rr * 1.7))), st = w / k; let o = ''; const top = R.art.r(0.35, 0.65);
      for (let row = 3; row >= 0; row--) for (let i = 0; i < k + (row % 2 ? 1 : 0); i++) { const t = (i + (row % 2 ? 0 : 0.5)) / k, reach = 3.9 * Math.exp(-Math.pow((t - top) * 2.3, 2)); if (row > reach) continue; const x = x0 + t * w, y = y0 - row * rr * 0.86; o += O(x, y, rr * 1.12, bg) + [1, 0.7, 0.4].map((q, z) => (z === 2 ? O(x, y, rr * q, acc) : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr * q - rr * 0.06)}" fill="none" stroke="${acc}" stroke-width="${n(rr * 0.17)}"/>`)).join(''); }
      return A.clip(`M${n(x0 - 60)} ${n(y0 - 400)}H${n(x0 + w + 60)}V${n(y0)}H${n(x0 - 60)}Z`, o) + S(`M${n(x0 - rr)} ${n(y0)}H${n(x0 + w + rr)}`, acc, 5); };
    const stars = () => { let o = ''; for (let i = 0; i < 9; i++) o += P(A.star(R.art.r(6, 13), 4, 0.3), acc, `transform="translate(${n(R.art.r(50, W - 50))} ${n(R.art.r(50, H - 500))})"`); return o; }; g += stars();
    const free = Math.min(Math.max(hb + 232, H - 560), H - 400), supW = L.support.length ? Math.max(...L.support.map((s) => SZ.outline(sf, s, 0).w * 0.34)) : 0, gapR = W - 20 - (Math.max(title.x2 + dx, tx + supW) + 50); g += right ? (tx > 190 ? bank(20, R.layout.r(400, 480), Math.min(tx - 70, 270), 0.9) : '') + bank(W - 20 - 440, free, 440, 1.1) : (gapR > 130 ? bank(W - 20 - Math.min(gapR, 280), R.layout.r(300, 400), Math.min(gapR, 280), 0.9) : '') + bank(20, free, 420, 1.1);
    /* rays and rain are knocked out around the words */
    g += head.replace(/<path d="([^"]+)" fill="[^"]+"\/>/g, (m, q) => S(q, bg, 30, 'stroke-linejoin="round"')) + head; const rim = R.art.i(0, 2), at = (q, a) => `${n(cx + q * Math.cos(a))} ${n(cy + q * Math.sin(a))}`; g += O(cx, cy, r + (rim === 0 ? 34 : 46), bg);
    if (rim === 0) { let fl = ''; const m = 72; for (let i = 0; i < m; i++) { const a0 = (i / m) * 6.283, st = 6.283 / m, q = r + (i % 2 ? 46 : 74); fl += `M${at(r + 6, a0)}Q${at(r + 34, a0 + st * 0.18)} ${at(q, a0 + st / 2)}Q${at(r + 34, a0 + st * 0.82)} ${at(r + 6, a0 + st)}Z`; } g += P(fl, pale); }
    else if (rim === 1) { let bd = ''; const m = Math.round((6.283 * (r + 32)) / 30); for (let i = 0; i < m; i++) { const a = (i / m) * 6.283; bd += A.cd(cx + (r + 31) * Math.cos(a), cy + (r + 31) * Math.sin(a), 9); } g += P(bd, acc) + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r + 50)}" fill="none" stroke="${pale}" stroke-width="7"/>`; }
    else g += [[52, 5], [38, 10]].map(([q, w]) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r + q)}" fill="none" stroke="${pale}" stroke-width="${w}"/>`).join('');
    g += O(cx, cy, r + 22, pale) + O(cx, cy, r, bg);
    let y = H - 218; const st = starMark(acc, 8, 0.45), chord = (yy) => { const h = Math.sqrt(Math.max(0, r * r - (cy - yy) ** 2)) - 34, l = Math.max(56, cx - h), q = Math.min(W - 56, cx + h); return [(l + q) / 2, q - l]; }, [mx, mw] = chord(y + 26); g += G(`translate(${n(mx)} ${y})`, A.divider(Math.min(500, mw - 90), acc)); y += 56;
    const foot = []; if (L.when.length) foot.push([L.when.map(up), 38, pale]); if (L.where.length) foot.push([L.where.map(up), 29, pale]); if (L.fine.length) foot.push([L.fine.map(up), 21, acc]);
    if (!foot.length && !L.support.length) foot.push([[up(d.title)], 28, pale]);
    foot.forEach(([parts, size, col]) => { const s = row(parts, { font: sf, size, x: mx, y, anchor: 'm', maxW: Math.min(640 + X, mw), fill: col, mark: st }); g += s.svg; y += size * 1.02 + 12; });
    return wrapSvg(bg, g + S(`M12 12H${W - 12}V${H - 12}H12Z`, pale, 24));
  } };

  /* 3. Incline: everything sits on one slope, with extruded slab letters */
  styles.incline = { name: 'Incline', palettes: ['cyanotype', 'bone', 'linen', 'lemon', 'mint', 'mustard', 'sky', 'brick', 'lilac'], make(d, R, p) {
    const L = lines(d), bg = p.bg, ink = p.ink, acc = C.on(bg, [p.a, p.c, p.b], 2), k = R.layout.r(0.3, 0.42) * Math.min(1, H / W * 0.75) * (R.layout.chance(0.75) ? -1 : 1), tf = R.type.pick(['alfa', 'holtwood', 'ultra', 'bowlby', 'anton']), sf = R.type.pick(['league', 'barlow', 'sofia']);
    const cx = W / 2, sk = `matrix(1 ${n(k * 100) / 100} 0 1 0 ${n(-k * cx)})`;
    const t = SZ.stack(up(d.title), { font: tf, x: 78, y: 0, width: 720 + X, maxH: 380 * Y, maxLines: 3, gap: 52, track: 0.015, ratio: 1.8 });
    let below = '', y = t.y2 + 42; const sup = L.support.length ? SZ.para([L.support.map(up).join(' / ')], { font: L.support.join(' / ').length > 62 ? sf : tf === 'anton' ? 'alfa' : tf, size: 34, x: 78, y: t.y2 + 46, width: 740 + X, fill: ink }) : null; if (sup) { below += sup.svg; y = sup.y2 + 26; }
    [L.when, L.where].forEach((q) => { if (q.length) { const s = row(q.map(up), { font: sf, size: 45, wrap: true, x: 78, y: y + SZ.capH(sf, 45), maxW: 740 + X, fill: C.on(bg, [acc, ink], 3) }); below += s.svg; y = s.y2 + 15; } });
    if (L.fine.length) { const s = row(L.fine.map(up), { font: sf, size: 30, wrap: true, x: 78, y: y + SZ.capH(sf, 30) + 2, maxW: 740 + X, fill: ink }); below += s.svg; y = s.y2; }
    const hh = y, y0 = H * 0.5 - hh * 0.5 + 20; const face = R.art.i(0, 2), /* on a strong ground the letters turn pale so they stand clear of it, and their edge stays dark */
      strong = C.chroma(bg) > 0.04, paper = strong ? C.mix(p.light, '#ffffff', 0.55) : bg, edge = strong && C.contrast(ink, paper) < 4.5 ? p.dark : ink, /* the shading stays a colour, never the outline's, and stops short of the edge so every letter keeps its shape */
      shade = strong ? C.on(paper, [acc, p.a, p.c, p.b, bg].filter((c) => C.contrast(c, edge) > 1.9 && C.contrast(c, paper) > 1.45), 1.45) : C.on(bg, [acc, p.a, p.c, p.b].filter((c) => C.contrast(c, ink) > 1.9 && C.contrast(c, bg) > 1.25), 1.25) || C.mix(bg, ink, 0.3),
      fill = (it) => { const b = [it.x1, it.y1, it.w, it.h], fine = Math.min(1, Math.max(0.6, it.h / 190)); if (face === 0) return A.lines(b, 7.4 * fine, 1.1, 2.9 * fine, shade); if (face === 1) return A.dots(b, 8.5 * fine, 0.6, (x, yy) => Math.max(0, yy - 0.22) * 0.85, shade); let q = ''; const N = 13; for (let i = 0; i < N; i++) { const st = it.h / N; q += B(it.x1, it.y1 + i * st + st * (1 - i / N) * 0.6, it.w, st * (0.12 + (i / N) * 0.5), shade); } return q; }; const deep = R.layout.i(11, 16), dir = k < 0 ? 1 : -1; let title = '';
    for (const it of t.items) { let ex = ''; const small = it.h < 105, dp = small ? 7 : deep; for (let i = dp; i > 0; i--) ex += `<use href="#ID" x="${n(i * 1.5 * dir)}" y="${n(i * 0.9)}"/>`; const id = SZ.id(); title += `<g fill="${edge}"><path id="${id}" d="${it.d}"/>${ex.replace(/ID/g, id)}</g>` + P(it.d, paper) + (small ? '' : A.clip(it.d, fill(it) + S(it.d, paper, Math.min(17, it.h * 0.085), 'stroke-linejoin="round"'))) + S(it.d, edge, small ? 2.6 : 3.4, 'stroke-linejoin="round"'); }
    const kicker = d.kicker ? T(up(d.kicker), { font: sf, size: 40, x: 78, y: -30, fill: C.on(bg, [acc, ink], 3), maxW: 700 + X }).svg : '';
    /* bands of stripes that swell from hairline to bar */
    const two = R.art.chance(0.4), band = (yc, m, down) => { let q = ''; const gap = 13; for (let i = 0; i < m; i++) { const t = down ? i / (m - 1) : 1 - i / (m - 1), w = 1.6 + t * 8.4; q += B(-10, yc + i * gap - w / 2, W + 20, w, two && i % 4 === (down ? 0 : m % 4) ? ink : acc); } return q; };
    const m = 17, upper = y0 - 210 - m * 13, lower = y0 + hh + 60;
    return wrapSvg(bg, G(sk, band(upper, m, false) + band(lower, m, true)) + G(sk, G(`translate(0 ${n(y0)})`, kicker + title + below)) + S(`M22 22H${W - 22}V${H - 22}H22Z`, bg, 46) + S(`M26 26H${W - 26}V${H - 26}H26Z`, ink, 5));
  } };

  /* the letters' paper, edge and shading, chosen so every letter keeps its shape on any ground */
  const relief = (p, bg, ink) => { const strong = C.chroma(bg) > 0.04, paper = strong ? C.mix(p.light, '#ffffff', 0.55) : bg, edge = strong && C.contrast(ink, paper) < 4.5 ? p.dark : ink, all = [p.a, p.c, p.b, bg]; return { paper, edge, shade: all.find((c) => C.contrast(c, edge) > 1.9 && C.contrast(c, paper) > 1.45) || C.mix(paper, edge, 0.3) }; };
  const filler = (R, shade) => { const face = R.art.i(0, 2); return (it) => { const b = [it.x1, it.y1, it.w, it.h], f = Math.min(1.15, Math.max(0.6, it.h / 190)); if (face === 0) return A.lines(b, 7.4 * f, 1.1, 2.9 * f, shade); if (face === 1) return A.dots(b, 8.5 * f, 0.6, (x, yy) => Math.max(0, yy - 0.22) * 0.85, shade); let q = ''; const N = 13; for (let i = 0; i < N; i++) { const st = it.h / N; q += B(it.x1, it.y1 + i * st + st * (1 - i / N) * 0.6, it.w, st * (0.12 + (i / N) * 0.5), shade); } return q; }; };
  const faced = (d, it, c, fill) => { const small = it.h < 95; return P(d, c.paper) + (small ? '' : A.clip(d, fill(it) + S(d, c.paper, Math.min(17, it.h * 0.085), 'stroke-linejoin="round"'))) + S(d, c.edge, small ? 2.6 : 3.6, 'stroke-linejoin="round"'); };
  const incFonts = ['alfa', 'holtwood', 'ultra', 'bowlby', 'anton'];
  const factRows = (L, y, o) => { let g = ''; [[L.support.length ? [L.support.map(up).join(' / ')] : [], 31, 0], [L.when.map(up), 45, 1], [L.where.map(up), 40, 1], [L.fine.map(up), 29, 0]].forEach(([q, size, hot]) => { if (!q.length) return; const s = row(q, { font: o.sf, size, wrap: true, x: o.x, y: y + SZ.capH(o.sf, size), anchor: o.anchor || 'l', maxW: o.w, fill: hot ? o.hot : o.ink }); g += s.svg; y = s.y2 + 17; }); return { svg: g, y: y - 17 }; };
  const inkset = (bg, p) => { const l = [p.a, p.c, p.b, p.ink].filter((c, i, a) => C.contrast(c, bg) > 1.3 && a.indexOf(c) === i); /* chosen colours can all sit close to the background, so tones of the ink stand in */ for (const t of [0.35, 0.6]) if (SZ.tones.now && l.filter((c) => c !== p.ink).length < 2) l.push(C.mix(p.ink, bg, t)); return l; };

  const leans = {};
  /* the whole sheet leans: broad flat stripes run off every edge */
  leans.sweep = function (d, R, p) {
    const L = lines(d), bg = p.bg, ink = p.ink, c = relief(p, bg, ink), dir = R.layout.chance(0.5) ? -1 : 1, k = R.layout.r(0.26, 0.34) * dir, tf = R.type.pick(incFonts), sf = R.type.pick(['league', 'barlow', 'sofia']), cx = W / 2, M = 56, fill = filler(R, c.shade);
    const t = SZ.stack(up(d.title), { font: tf, x: M, y: 0, width: W - 2 * M - 26, maxH: 470 * Y, maxLines: 3, gap: 40, track: 0.012, ratio: 1.9 }); let title = ''; const deep = 14, sx = -dir;
    for (const it of t.items) { const id = SZ.id(); let ex = ''; for (let i = deep; i > 0; i--) ex += `<use href="#${id}" x="${n(i * 1.6 * sx)}" y="${n(i)}"/>`; title += `<g fill="${c.edge}"><path id="${id}" d="${it.d}"/>${ex}</g>` + faced(it.d, it, c, fill); }
    const f = factRows(L, t.y2 + 44, { sf, x: M + 4, w: W - 2 * M - 20, ink, hot: C.on(bg, [p.a, p.c, ink], 3) }), kh = d.kicker ? 66 : 0, kick = d.kicker ? T(up(d.kicker), { font: sf, size: 42, x: M + 4, y: -30, fill: C.on(bg, [p.a, p.c, ink], 3), maxW: W - 2 * M }).svg : '';
    const h = f.y, y0 = H / 2 - h / 2 + kh / 2, all = inkset(bg, p).filter((v) => v !== ink), hot = all.slice().sort((a, b) => C.chroma(b) - C.chroma(a)).slice(0, 2), corner = R.colour.pick(hot), cols = all.filter((v) => v !== corner), seq = [cols[0], cols[1 % cols.length], ink, corner];
    const bands = (y, s) => { let o = '', q = y; [16, 26, 38].forEach((w, i) => { o += B(-60, s > 0 ? q : q - w, W + 120, w, seq[i]); q += s * (w + 13); }); return o + B(-60, s > 0 ? q : q - 1500, W + 120, 1500, seq[3]); };
    return wrapSvg(bg, G(`matrix(1 ${n(k * 1000) / 1000} 0 1 0 ${n(-k * cx)})`, bands(y0 - kh - 62, -1) + bands(y0 + h + 58, 1) + G(`translate(0 ${n(y0)})`, kick + title + f.svg)));
  };

  /* a framed panel of fine stripes and a headline, all on one slope, over a level footer for the facts */
  leans.panel = function (d, R, p) {
    const L = lines(d), bg = p.bg, ink = p.ink, c = relief(p, bg, ink), k = R.layout.r(0.24, 0.32) * (R.layout.chance(0.7) ? -1 : 1), tf = R.type.pick(incFonts), sf = R.type.pick(['league', 'barlow', 'sofia']), cx = W / 2, M = 64, acc = C.on(bg, [p.a, p.c, p.b], 2), hot = C.on(bg, [p.a, p.c, ink], 3), fill = filler(R, c.shade), dir = k < 0 ? 1 : -1;
    const f = factRows(L, 0, { sf, x: cx, anchor: 'm', w: W - 2 * M - 10, ink, hot }), fy = H - 74 - f.y, bot = fy - 34, top = 26, kh = d.kicker ? 58 : 0;
    const t = SZ.stack(up(d.title), { font: tf, x: cx, anchor: 'm', y: 0, width: W - 2 * M - 10, maxH: Math.min(470 * Y, (bot - top) * 0.62), maxLines: 3, gap: 44, track: 0.012, ratio: 1.9 }); let title = '';
    for (const it of t.items) { const id = SZ.id(); let ex = ''; for (let i = 14; i > 0; i--) ex += `<use href="#${id}" x="${n(i * 1.5 * dir)}" y="${n(i)}"/>`; title += `<g fill="${c.edge}"><path id="${id}" d="${it.d}"/>${ex}</g>` + faced(it.d, it, c, fill); }
    const y0 = (top + bot) / 2 - (t.y2 - kh) / 2, two = R.art.chance(0.5), reach = Math.abs(k) * cx, N = Math.ceil((Math.max(y0, bot - y0 - t.y2) + reach) / 15) + 1; let b = ''; for (let i = 0; i < N; i++) { const w = Math.min(11.5, 1.8 + i * 0.62), col = two && i % 4 === 3 ? ink : acc; b += B(-20, y0 - 38 - kh - i * 15 - w, W + 40, w, col) + B(-20, y0 + t.y2 + 54 + i * 15, W + 40, w, col); }
    const kick = d.kicker ? T(up(d.kicker), { font: sf, size: 40, x: t.x1, y: y0 - 28, maxW: t.x2 - t.x1, track: 0.02, fill: hot }).svg : '';
    return wrapSvg(bg, A.clip(`M26 26H${W - 26}V${n(bot)}H26Z`, G(`matrix(1 ${n(k * 1000) / 1000} 0 1 0 ${n(-k * cx)})`, b + kick + G(`translate(0 ${n(y0)})`, title))) + B(26, bot, W - 52, 5, ink) + G(`translate(0 ${n(fy)})`, f.svg) + S(`M26 26H${W - 26}V${H - 26}H26Z`, ink, 5));
  };

  /* the headline drops away below in coloured copies of itself, each step thinner than the last; every shadow falls the same way */
  leans.echo = function (d, R, p) {
    const L = lines(d), bg = p.bg, ink = p.ink, c = relief(p, bg, ink), dir = R.layout.chance(0.5) ? -1 : 1, k = R.layout.r(0.2, 0.27) * dir, tf = R.type.pick(incFonts), sf = R.type.pick(['league', 'barlow', 'sofia']), cx = W / 2, M = 64, fill = filler(R, c.shade), hot = C.on(bg, [p.a, p.c, ink], 3);
    const t = SZ.stack(up(d.title), { font: tf, x: cx, anchor: 'm', y: 0, width: W - 2 * M, maxH: 400 * Y, maxLines: 3, gap: 30, track: 0.012, ratio: 1.9 }), f = factRows(L, 0, { sf, x: M, w: W - 2 * M - 10, ink, hot }), kick = d.kicker ? T(up(d.kicker), { font: sf, size: 42, x: M, y: 0, fill: hot, maxW: W - 2 * M }) : null, kh = kick ? 74 : 0;
    /* as far as the sheet allows, but never so deep that the trail outweighs the words */
    const drop = Math.abs(k) * (W / 2 - M), free = H - 96 - drop * 2 - t.y2 - f.y - kh - 64, K = 7, reach = Math.max(90, Math.min(330 * Y, free, t.y2 * 0.95)), sum = (1 - 0.8 ** K) / 0.2, at = (i) => (reach * (1 - 0.8 ** i)) / 0.2 / sum;
    const ids = t.items.map(() => SZ.id()), cols = inkset(bg, p).filter((v) => v !== ink), set = [...cols, c.paper === bg ? ink : c.paper], last = ids.length - 1; let e = `<defs>${t.items.map((it, i) => `<path id="${ids[i]}" d="${it.d}"/>`).join('')}</defs>`;
    for (let i = K; i > 0; i--) { const col = i === 1 ? c.edge : set[(i - 2) % set.length]; e += `<g fill="${col}" stroke="${col}" stroke-width="42" stroke-linejoin="round"><use href="#${ids[last]}" y="${n(at(i))}"/></g>`; }
    /* above the last line the shadow is all one dark, so no specks of colour show between the letters */
    e += `<g fill="${c.edge}" stroke="${c.edge}" stroke-width="36" stroke-linejoin="round">${ids.map((id, i) => [1, 2, 3].map((q) => `<use href="#${id}" y="${n((q / 3) * (i === last ? at(1) : 54))}"/>`).join('')).join('')}</g>`;
    e += `<g fill="${c.edge}" stroke="${c.edge}" stroke-width="30" stroke-linejoin="round">${ids.map((id) => `<use href="#${id}"/>`).join('')}</g>`;
    const all = kh + t.y2 + reach + 64 + f.y, /* a slope that falls to the right lifts the small print, so the block sits a little lower */ y0 = (H - all) / 2 + kh + (k > 0 ? drop * 0.45 : 0);
    return wrapSvg(bg, G(`matrix(1 ${n(k * 1000) / 1000} 0 1 0 ${n(-k * cx)})`, (kick ? G(`translate(0 ${n(y0 - 46)})`, kick.svg) : '') + G(`translate(0 ${n(y0)})`, e + t.items.map((it) => faced(it.d, it, c, fill)).join('')) + G(`translate(0 ${n(y0 + t.y2 + reach + 64)})`, f.svg)));
  };
  /* codes chosen by hand keep the layout they were chosen in; the trail is a loud idea, so it turns up only now and then */
  { const first = styles.incline.make, kept = ['vlt9', 'kqpk'];
    styles.incline.make = function (d, R0, p, seed) { if (kept.includes(seed)) return first(d, R0, p); const q = (k) => SZ.rng(`${seed}:incline:new-${k}`), R = { type: q('type'), layout: q('layout'), art: q('art'), colour: q('colour') }, v = q('pick').f(); return v < 0.1 ? first(d, R0, p) : v >= 0.16 && v < 0.26 ? leans.echo(d, R, p) : v >= 0.26 && v < 0.52 ? leans.sweep(d, R, p) : leans.panel(d, R, p); }; }

  /* 4. Headliner: type as wide as the sheet, one big halftone object */
  styles.headliner = { name: 'Headliner', palettes: ['tomato', 'bone', 'carbon', 'mustard', 'ultramarine', 'brick', 'lemon', 'slate', 'clay', 'rosewood'], make(d, R, p) {
    const L = lines(d), bg = p.bg, faces = R.type.shuffle(['anton', 'league', 'bigshoulders', 'sofia', 'bowlby', 'archivo']), sf = R.type.pick(['schibsted', 'barlow', 'bricolage']), M = 54, col = p.big(bg, R.colour.chance(0.6) ? p.a : p.ink), ink = p.small(bg);
    const low = R.layout.chance(0.4); let g = ''; const top = [], colw = (W - 2 * M - 30) / 2;
    const foot = (y) => { const s = 25; let o = B(M, y, W - 2 * M, 6, ink); const cells = [L.when, L.where, L.fine].filter((q) => q.length), cw = (W - 2 * M) / Math.max(2, cells.length); let y2 = y; const cz = cellSize(cells, sf, s + 3, cw - 26); cells.forEach((q, i) => { const c = SZ.para(q, { font: sf, size: cz, x: M + i * cw, y: y + 28, width: cw - 26, lead: 1.28, fill: ink }); o += c.svg; y2 = Math.max(y2, c.y2); }); return { svg: o, y2 }; };
    const f0 = foot(0), fy = H - M - f0.y2; g += foot(fy).svg;
    let y = M; const over = [d.kicker, ...L.support].filter(Boolean);
    const strip = (yy) => { const s = SZ.para([over.join('  /  ')], { font: sf, size: 27, x: M, y: yy, width: W - 2 * M, lead: 1.25, fill: ink }); return s; };
    const avail = fy - M; const maxT = avail * (d.title.split(' ').length > 2 ? 0.5 : 0.42);
    /* first face, in seeded order, whose lines can fill the sheet */
    const tries = faces.map((f) => [f, SZ.stack(up(d.title), { font: f, x: M, y: 0, width: W - 2 * M, maxH: maxT, maxLines: 3, gap: 16, ratio: 2.4 })]), [tf, t0] = tries.find((q) => q[1].fill > 0.985) || tries.sort((a, b) => b[1].fill - a[1].fill)[0], th = t0.y2;
    const st0 = over.length ? strip(0) : { y2: 0 }; let boxY1, boxY2, ty;
    if (low) { ty = fy - 34 - th; boxY1 = M + (over.length ? st0.y2 + 24 : 0); boxY2 = ty + Math.min(60, t0.items[0].h * 0.3); if (over.length) g += strip(M).svg; } else { ty = M; boxY1 = ty + th - Math.min(70, t0.items[t0.items.length - 1].h * 0.34); boxY2 = fy - 30 - (over.length ? st0.y2 + 26 : 0); if (over.length) g += strip(boxY2 + 26).svg; }
    const block = C.L(bg) > 0.55 ? C.on(bg, R.colour.shuffle([p.ink, p.a, p.c]), 2.2) : C.on(bg, R.colour.shuffle([p.a, p.b, p.ink]), 2.2), bh = boxY2 - boxY1, tex = R.art.i(0, 3), tone = C.mix(block, C.L(block) > 0.5 ? p.dark : p.light, 0.22); const box = [M, boxY1, W - 2 * M, bh];
    let back = B(...box, block); const bc = [M + (W - 2 * M) * R.layout.r(0.4, 0.6), boxY1 + bh * 0.52];
    if (tex === 0) back += A.dots(box, 15, 0.6, (x, yy) => Math.max(0, 1 - yy * 1.3), tone); else if (tex === 1) { let q = ''; for (let i = 0; i < 28; i += 2) { const a = (i / 28) * 6.283, b = ((i + 1) / 28) * 6.283; q += `M${n(bc[0])} ${n(bc[1])}L${n(bc[0] + 1300 * Math.cos(a))} ${n(bc[1] + 1300 * Math.sin(a))}L${n(bc[0] + 1300 * Math.cos(b))} ${n(bc[1] + 1300 * Math.sin(b))}Z`; } back += P(q, tone); } else if (tex === 2) back += O(bc[0], bc[1], bh * 0.42, tone); else back += A.lines(box, 22, 0, 9, tone);
    const [ob, sh] = [C.on(block, [p.light, p.b, p.a], 1.7), C.on(block, [p.dark], 1.05)], acc = C.on(block, [p.a, p.c, p.b, p.light].filter((c) => c !== block && C.contrast(c, sh) > 1.6).concat(ob), 1.5);
    const pal = { base: ob, shade: C.contrast(sh, block) < 1.15 && C.L(block) < 0.4 ? C.shift(block, -0.12) : sh, light: C.mix(ob, '#ffffff', 0.5), accent: acc };
    const clear = low ? 0 : Math.min(40, t0.items[t0.items.length - 1].h * 0.2); const kind = A.discFor(d.topics, R.art); back += G(`translate(${n(bc[0])} ${n(bc[1] + clear)}) scale(${n(Math.min((bh - clear) / 430, 1.75) * 100) / 100}) rotate(${n(R.art.r(-9, 9))})`, (A.disc[kind] || SZ.forms[kind])(pal));
    g += A.clip(`M${M} ${n(boxY1)}h${W - 2 * M}v${n(bh)}h${-(W - 2 * M)}Z`, back);
    const t = SZ.stack(up(d.title), { font: tf, x: M, y: ty, width: W - 2 * M, maxH: maxT, maxLines: 3, gap: 16, ratio: 2.4, fill: col }); const wide = Math.max(...t.items.map((i) => i.w));
    g += t.items.map((i) => S(i.d, bg, 14, 'stroke-linejoin="round"')).join('') + t.svg;
    return wrapSvg(bg, g + A.wear(R.art, bg, 420));
  } };

  /* 5. Cutout: magazine collage with offset blocks and screened objects */
  styles.cutout = { name: 'Cutout', palettes: ['slate', 'ultramarine', 'tomato', 'sky', 'mustard', 'plum', 'lagoon', 'lilac', 'bone', 'clay'], make(d, R, p) {
    const L = lines(d), bg = p.bg, tf = R.type.pick(['league', 'sofia', 'schibsted', 'bricolage', 'anton']), mf = R.type.pick(['dmmono', 'martian']), M = 56, ms = mf === 'martian' ? 17 : 21; const text = p.small(bg), head = p.big(bg, p.ink);
    const artTop = R.layout.chance(0.65); const cols = R.colour.shuffle([p.a, p.b, p.c]).sort((x, y) => (C.contrast(bg, y) > 1.5) - (C.contrast(bg, x) > 1.5));
    const t0 = SZ.rag(d.title, { font: tf, x: M, y: 0, width: W - 2 * M, maxH: 300 * Y, maxLines: 3, maxSize: 190 * Math.max(1, Y), lead: tf === 'league' || tf === 'sofia' || tf === 'anton' ? 0.94 : 1 }), th = t0.y2 - t0.y1;
    const chip = C.on(bg, cols, 2.6); let g = ''; const chips = (parts, y) => { let x = M, o = ''; for (const q of parts) { const s = up(q), w = SZ.outline(mf, s, 0.02).w * ms / 100 + 26; if (x > M && x + w > W - M) { x = M; y += ms + 32; } const ww = Math.min(w, W - 2 * M); o += `<rect x="${x}" y="${n(y)}" width="${n(ww)}" height="${ms + 22}" fill="${chip}"/>` + T(s, { font: mf, size: ms, track: 0.02, x: x + 13, y: y + 11 + ms * 0.5 + SZ.capH(mf, ms) / 2, fill: C.on(chip, [p.dark, p.light, '#ffffff'], 4.5), maxW: ww - 26 }).svg; x += ww + 12; } return { svg: o, y2: y + ms + 22 }; };
    const tags = [...L.when, ...L.where], c0 = tags.length ? chips(tags, 0).y2 : 0; const body = [...L.support, ...L.fine]; const pr = (y) => SZ.para(body, { font: 'schibstedm', size: 29, x: M, y, width: W - 2 * M - 60, lead: 1.32, fill: text }); const b0 = body.length ? pr(0).y2 : 0;
    const kh = d.kicker ? ms + 26 : 0, blockH = kh + th + (b0 ? 28 + b0 : 0) + (c0 ? 32 + c0 : 0), a1 = artTop ? 0 : M + blockH + 40, a2 = artTop ? H - M - blockH - 44 : H, ah = a2 - a1; let y = artTop ? H - M - blockH : M;
    /* the blocks step across each other; the object breaks out of them */
    const x0 = R.layout.r(0.1, 0.18) * W, w1 = R.layout.r(0.36, 0.44) * W, w2 = W - x0 - w1 - R.layout.r(0.06, 0.12) * W, o1 = artTop ? 0.1 : 0.08; const r1 = [x0, a1 + ah * o1, w1, ah * (0.88 - o1)], r2 = [x0 + w1, a1 + ah * (o1 + 0.12), w2, ah * (0.98 - o1 - 0.12)], r3 = [R.layout.chance(0.5) ? x0 - 44 : x0 + w1 + w2 - 150, a1 + ah * 0.72, 210, ah * 0.2];
    const tone = (c) => C.mix(c, C.L(c) > 0.5 ? p.dark : p.light, 0.3); let art = B(...r1, cols[0]) + A.clip(`M${n(r1[0])} ${n(r1[1])}h${n(r1[2])}v${n(r1[3])}h${n(-r1[2])}Z`, A.dots(r1, 10, 0.4, (x, yy) => yy * 0.75, tone(cols[0])));
    art += B(...r2, cols[1]) + A.clip(`M${n(r2[0])} ${n(r2[1])}h${n(r2[2])}v${n(r2[3])}h${n(-r2[2])}Z`, R.art.chance(0.5) ? A.lines(r2, 13, R.art.pick([0, 0.785, 1.571]), 3, tone(cols[1])) : A.dots(r2, 12, 0.785, (x, yy) => 0.16 + 0.5 * (1 - yy) * x, tone(cols[1])));
    const kind = A.objectFor(d.topics, R.art), dk = C.mix(p.dark, '#0c0c0c', 0.45), pal = { base: '#f6f3ea', shade: dk, light: '#ffffff', accent: R.art.chance(0.6) ? '#cfcbc0' : p.light === bg ? '#e6e2d6' : p.light }; const sc = Math.min(ah / 455, 1.7), ox = x0 + (w1 + w2) * R.layout.r(0.46, 0.56), oy = a1 + ah * (artTop ? 0.54 : 0.5), id = SZ.id();
    /* white paper edge around the object, as if cut with scissors */
    art += `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="8" result="m"/><feFlood flood-color="#fffdf7"/><feComposite in2="m" operator="in" result="e"/><feMerge><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` + `<g filter="url(#${id})">${A.setObject(kind, pal, ox, oy, sc, R.art.r(-9, 9))}</g>`;
    g += art; if (d.kicker) { g += T(up(d.kicker), { font: mf, size: ms, track: 0.02, x: M, y: y + ms, fill: text, maxW: W - 2 * M }).svg; y += kh; }
    const t = SZ.rag(d.title, { font: tf, x: M, y: 0, width: W - 2 * M, maxH: 300 * Y, maxLines: 3, maxSize: 190 * Math.max(1, Y), lead: tf === 'league' || tf === 'sofia' || tf === 'anton' ? 0.94 : 1, fill: head }); g += G(`translate(0 ${n(y - t.y1)})`, t.svg); y += th;
    if (b0) { g += pr(y + 28).svg; y += 28 + b0; } if (c0) g += chips(tags, y + 32).svg;
    return wrapSvg(bg, g);
  } };

  /* 6. Archway: bent lettering over a window onto a scene */
  styles.archway = { name: 'Archway', palettes: ['oxblood', 'pine', 'lagoon', 'midnight', 'mustard', 'clay', 'tomato', 'plum', 'forest'], make(d, R, p) {
    const L = lines(d), bg = p.isDark ? p.bg : R.colour.chance(0.5) ? p.dark : p.bg, pale = C.on(bg, [p.light, p.ink, p.dark], 4.5), acc = C.on(bg, [p.a, p.b, p.c, pale], 3), tf = R.type.pick(['anton', 'alfa', 'holtwood', 'bowlby', 'caprasimo', 'sofia', 'chango']), sf = R.type.pick(['league', 'barlow', 'sofia']), M = 62; let g = '', y = 74;
    const wide = (s, yy, col, sz) => { const g0 = SZ.outline(sf, up(s), 0), adv = (W - 2 * M - g0.w * sz / 100) / Math.max(1, s.length - 1) / sz; return T(up(s), { font: sf, size: sz, track: Math.max(0.02, Math.min(0.62, adv)), x: W / 2, y: yy, anchor: 'm', fill: col, maxW: W - 2 * M }); };
    if (d.kicker) { const k = wide(d.kicker, y + 34, acc, 44); g += k.svg; y = k.y2 + 24; }
    const rise = R.layout.r(70, 100), t = SZ.stack(up(d.title), { font: tf, x: M, y: 0, width: W - 2 * M, maxH: 300 * Y, maxLines: 3, gap: 18, track: 0.01, ratio: 2 }); const x0 = t.x1, ww = t.x2 - t.x1, k = (W - 2 * M) / ww, th = t.y2;
    /* top edge flat, bottom edge follows the arch */
    const bend = (x, yy) => { const X = M + (x - x0) * k, u = (X - W / 2) / (W / 2 - M); return [X, y + yy * (1 + (rise / th) * (u * u))]; };
    for (const it of t.items) g += P(SZ.d(SZ.map(SZ.dice(it.cmds, 9), bend)), pale);
    let yb = y + th; const curve = (yy) => (x) => { const u = (x - W / 2) / (W / 2 - M); return yy + rise * u * u; };
    if (L.support.length) { const s = wide(L.support.join(' + '), 0, acc, 40), f = curve(yb + 58); g += P(SZ.d(SZ.map(SZ.dice(s.cmds, 6), (x, yy) => [x, f(x) + yy])), acc); yb += 64; }
    /* window */
    const foot = [L.when, L.where, L.fine].filter((q) => q.length), fh = foot.length ? 34 + foot.reduce((s, q, i) => s + [58, 46, 34][i], 0) : 40, wy = yb + 22, wb = H - 44 - fh, f = curve(wy); let top = `M${M} ${n(f(M))}`; for (let i = 1; i <= 40; i++) { const x = M + ((W - 2 * M) * i) / 40; top += `L${n(x)} ${n(f(x))}`; } const win = top + `V${n(wb)}H${M}Z`; const sky = C.on(bg, R.colour.shuffle([p.b, p.a, p.light]), 1.7), rest = p.all.filter((c) => c !== sky && c !== bg).sort((a, b) => C.L(a) - C.L(b)), dark = bg === p.dark ? bg : p.dark, mid = rest.find((c) => C.contrast(c, sky) > 1.4 && C.contrast(c, dark) > 1.7 && c !== p.light) || C.mix(sky, dark, 0.42), sun = warm(rest).find((c) => c !== mid && C.contrast(c, sky) > 1.25 && C.contrast(c, dark) > 1.7) || p.light;
    g += A.clip(win, A.scene(R.art.pick(views(A.views.arched)), R.art, M, wy - 4, W - 2 * M, wb - wy + 4, { sky, far: C.mix(mid, sun, 0.5), mid, dark, light: p.light === sky ? C.mix(sky, '#ffffff', 0.6) : p.light, sun, guest: C.mix(p.light, sun, 0.15) }, { sun: true, guest: d.topics.includes('cat') ? 'cat' : null }) + A.wear(R.art, sky, 260, [M, wy, W - 2 * M, wb - wy])) + S(win, pale, 6);
    let fy = wb + 20; foot.forEach((q, i) => { const sz = [54, 40, 29][i]; fy += SZ.capH(sf, sz) + (i ? 14 : 12); const s = row(q.map(up), { font: sf, size: sz, track: 0.03, x: W / 2, y: fy, anchor: 'm', maxW: W - 2 * M, fill: i === 0 ? pale : i === 1 ? C.on(bg, [acc], 4.5) : pale, mark: starMark(acc, 5, 0.4) }); g += s.svg; });
    return wrapSvg(bg, g + A.wear(R.art, bg, 700) + S(`M30 30H${W - 30}V${H - 30}H30Z`, acc, 4));
  } };

  const sceneCols = (p, bg, sky) => { const rest = p.all.filter((c) => c !== sky && c !== bg).sort((a, b) => C.L(a) - C.L(b)), dark = bg === p.dark ? bg : p.dark, mid = rest.find((c) => C.contrast(c, sky) > 1.4 && C.contrast(c, dark) > 1.7 && c !== p.light) || C.mix(sky, dark, 0.42), sun = warm(rest).find((c) => c !== mid && C.contrast(c, sky) > 1.25 && C.contrast(c, dark) > 1.7) || p.light; return { sky, dark, s: { sky, far: C.mix(mid, sun, 0.5), mid, dark, light: p.light === sky ? C.mix(sky, '#ffffff', 0.6) : p.light, sun, guest: C.mix(p.light, sun, 0.15) } }; };
  /* small capitals let out to the full measure */
  const spread = (sf, s, yy, col, sz, M) => { const g0 = SZ.outline(sf, up(s), 0), adv = (W - 2 * M - g0.w * sz / 100) / Math.max(1, s.length - 1) / sz; return T(up(s), { font: sf, size: sz, track: Math.max(0.02, Math.min(0.62, adv)), x: W / 2, y: yy, anchor: 'm', fill: col, maxW: W - 2 * M }); };
  const archFont = (R) => R.type.pick(['anton', 'alfa', 'holtwood', 'bowlby', 'caprasimo', 'sofia', 'chango']);
  const archFoot = (L, sf, y, M, c1, c2, mark) => { let g = ''; [L.when, L.where, L.fine].filter((q) => q.length).forEach((q, i) => { const sz = [54, 40, 29][i]; y += SZ.capH(sf, sz) + (i ? 15 : 0); g += row(q.map(up), { font: sf, size: sz, track: 0.03, x: W / 2, y, anchor: 'm', maxW: W - 2 * M, fill: i === 1 ? c2 : c1, mark: starMark(mark, 5, 0.4) }).svg; }); return { svg: g, y }; };
  /* no window: the sky is the sheet, and the land runs down into the words */
  const openAir = function (d, R, p) {
    const L = lines(d), dark = p.dark, sky = C.on(dark, R.colour.shuffle([p.b, p.a, p.c]).concat(p.light), 2.6), c = sceneCols(p, dark, sky), tf = archFont(R), sf = R.type.pick(['league', 'barlow', 'sofia']), M = 54, head = C.on(sky, [p.light, dark], 3), small = C.on(sky, [head, dark, p.light], 4.5); let g = '', y = 66; if (d.kicker) { const k = spread(sf, d.kicker, y + 34, small, 44, M); g += k.svg; y = k.y2 + 24; }
    const t = SZ.stack(up(d.title), { font: tf, x: M, y: 0, width: W - 2 * M, maxH: 330 * Y, maxLines: 3, gap: 18, track: 0.01, ratio: 2 }), k = (W - 2 * M) / (t.x2 - t.x1), th = t.y2, /* a gentle curve: no letter grows by more than a fifth */ rise = Math.min(R.layout.r(48, 62), th * 0.2), U = (x) => (x - W / 2) / (W / 2 - M);
    const bend = (x, yy) => { const X = M + (x - t.x1) * k, u = U(X); return [X, y + yy * (1 + (rise / th) * u * u)]; }; for (const it of t.items) g += P(SZ.d(SZ.map(SZ.dice(it.cmds, 9), bend)), head); let yb = y + th;
    if (L.support.length) { const s = spread(sf, L.support.join(' + '), 0, small, 38, M); g += P(SZ.d(SZ.map(SZ.dice(s.cmds, 6), (x, yy) => { const u = U(x); return [x, yb + 56 + rise * u * u + yy]; })), small); yb += 58; }
    const f0 = archFoot(L, sf, 0, M, C.on(dark, [p.light], 4.5), C.on(dark, [c.s.sun, sky, p.light], 4.5), c.s.sun), wb = H - 58 - f0.y - 24, wy = yb + 24 + rise;
    return wrapSvg(sky, A.clip(`M0 0H${W}V${n(wb + 1)}H0Z`, A.scene(R.art.pick(views(['lake', 'farm', 'village', 'desert', 'camp', 'canyon'])), R.art, 0, wy, W, wb - wy, c.s, { sun: true, guest: d.topics.includes('cat') ? 'cat' : null })) + B(0, wb, W, H - wb, dark) + g + G(`translate(0 ${n(wb + 24)})`, f0.svg) + A.wear(R.art, sky, 420));
   };
  /* codes chosen by hand keep the window */
  { const first = styles.archway.make, kept = ['jxtk', 'bceb', 'hxxs'];
    styles.archway.make = function (d, R0, p, seed) { const q = (k) => SZ.rng(`${seed}:archway:new-${k}`); return kept.includes(seed) || q('pick').f() > 0.36 ? first(d, R0, p) : openAir(d, { type: q('type'), layout: q('layout'), art: q('art'), colour: q('colour') }, p); }; }

  /* 7. Folk: a field of cut-paper motifs around the words */
  styles.folk = { name: 'Folk', palettes: ['tomato', 'ultramarine', 'pine', 'mustard', 'brick', 'oxblood', 'lagoon', 'rosewood', 'linen', 'mint', 'sky'], make(d, R, p) {
    const L = lines(d), bg = p.bg, m = C.on(bg, [p.ink, p.light], 3.2), a0 = C.on(m, [p.a, p.c, p.b].filter((c) => c !== m), 1.8), acc = C.on(bg, [p.a, p.b, p.c].filter((c) => c !== m), 1.9), tf = R.type.pick(['caprasimo', 'sofia', 'germania', 'rubik', 'caprasimo', 'alfa']), sf = R.type.pick(['josefin', 'barlow', 'federo']); let g = '';
    const { lead, rest } = A.motifsFor(d.topics, R.art), bag = []; let li = 0, ri = 0; const next = (i) => (i % 4 === 1 ? lead[li++ % lead.length] : rest[ri++ % rest.length]);
    const M = 46, cols = Math.round(R.layout.pick([5, 6]) * (W / 900)), cell = (W - 2 * M) / cols, scale = cell / 108;
    const t = SZ.rag(d.title, { font: tf, x: W / 2, y: 0, width: W - 2 * M - 30, maxH: 270 * Y, maxLines: 3, maxSize: 175 * Math.max(1, Y), lead: 1, anchor: 'm', fill: m }), kt = d.kicker ? 50 : 0; let inner = '', yy = 0; if (kt) { inner += T(d.kicker, { font: sf, size: 38, x: W / 2, y: 30, anchor: 'm', maxW: 700 + X, fill: C.on(bg, [acc, m], 3) }).svg; yy = 64; }
    inner += G(`translate(0 ${n(yy - t.y1)})`, t.svg); yy += t.y2 - t.y1 + 30; const put = (parts, sz, col) => { if (!parts.length) return; const s = row(parts, { font: sf, size: sz, wrap: true, x: W / 2, y: yy + SZ.capH(sf, sz), anchor: 'm', maxW: W - 2 * M - 40, fill: col, mark: starMark(acc) }); inner += s.svg; yy += SZ.capH(sf, sz) + sz * 0.62 + (s.extra || 0); };
    put(L.support, 41, m); put(L.when, 45, C.on(bg, [acc, m], 3)); put(L.where, 38, m); put(L.fine, 31, m); const blockH = yy;
    const rows = Math.max(Y < 1 ? 2 : 3, Math.min(Math.floor((H - 2 * M - blockH - 70) / cell), Math.round(6 * Y))), a = Math.ceil(rows / 2), b = rows - a, slack = H - 2 * M - blockH - rows * cell, pad = slack / 2;
    const motif = (cx, cy, i) => { const name = next(i), alt = (i * 7 + R.art.i(0, 2)) % 5 === 0 ? acc : m, hi = alt === m ? a0 : C.on(alt, [m, bg], 1.8); return G(`translate(${n(cx)} ${n(cy)}) scale(${n(scale * 100) / 100})${name === 'bird' && R.art.chance(0.5) ? ' scale(-1 1)' : ''}`, A.motif[name](alt, hi, bg)); };
    const grid = (y0, rr, base) => { let o = ''; for (let r = 0; r < rr; r++) for (let c = 0; c < cols; c++) o += motif(M + (c + 0.5) * cell, y0 + (r + 0.5) * cell, base + r * cols + c); for (let r = 0; r <= rr; r++) for (let c = 1; c < cols; c++) { const x = M + c * cell, y = y0 + r * cell; if ((r === 0 && y0 < M + 5) || (r === rr && y0 > M + 5)) continue; o += (c + r) % 2 ? P(A.star(cell * 0.085, 4, 0.36), acc, `transform="translate(${n(x)} ${n(y)})"`) : O(x, y, cell * 0.03, m); } return o; };
    g += grid(M, a, 0) + G(`translate(0 ${n(M + a * cell + pad)})`, inner) + grid(H - M - b * cell, b, a * cols);
    return wrapSvg(bg, g + A.wear(R.art, bg, 380));
  } };

  /* swelling dots over a whole dark sheet, in rings; behind the words they sink back almost into the ground */
  function dotted(d, R, p) {
    const L = lines(d), bg = C.shift(p.dark, 0.02), ink = C.on(bg, ['#fffaf0'], 7), M = 58, high = R.layout.chance(0.35), tf = R.type.pick(['schibsted', 'bricolage', 'archivo', 'sofia', 'league', 'sofia', 'bodoni']), sf = 'schibstedm', tight = tf === 'league' || tf === 'sofia';
    const bright = R.colour.shuffle([p.a, p.c, p.b, p.bg, p.light].filter((c, i, a) => C.contrast(c, bg) > 2 && a.indexOf(c) === i)), inks = bright.sort((a, b) => (C.chroma(b) > 0.06) - (C.chroma(a) > 0.06)).slice(0, 3); while (inks.length < 3) inks.push(C.shift(inks[0], 0.1, 0, 60 * inks.length));
    const cells = [L.when, L.where, L.fine].filter((q) => q.length), over = [d.kicker, ...L.support].filter(Boolean), gx = (W - 2 * M) / Math.max(2, cells.length), cz = cellSize(cells, sf, 29, gx - 24), box = [];
    const info = (y) => { let o = '', y2 = y; box.length = 0; cells.forEach((q, i) => { const x = M + i * gx, t = SZ.para(q, { font: sf, size: cz, x, y: y + 24, width: gx - 24, lead: 1.32, fill: ink }); o += B(x, y, gx - 18, 4, ink) + t.svg; y2 = Math.max(y2, t.y2); box.push([x, y, x + gx - 18, t.y2]); }); return { svg: o, y2 }; };
    const t = SZ.rag(d.title, { font: tf, x: M, y: 0, width: W - 2 * M, maxH: 380 * Y, maxLines: 4, maxSize: (tight ? 250 : 178) * Math.max(1, Y), lead: tight ? 0.88 : 0.96, track: tight ? 0 : -0.025, fill: ink }), th = t.y2 - t.y1, i0 = info(0).y2, more = (y) => SZ.para(over, { font: sf, size: 32, x: M, y, width: W - 2 * M, lead: 1.3, fill: ink }), s0 = over.length ? more(0).y2 + 32 : 0;
    const ty = high ? M : H - M - i0 - (i0 ? 46 : 0) - th - s0, f = info(H - M - i0); let words = G(`translate(0 ${n(ty - t.y1)})`, t.svg) + f.svg; t.items.forEach((q) => box.push([q.x1, q.y1 + ty - t.y1, q.x2, q.y2 + ty - t.y1])); if (over.length) { const q = more(ty + th + 32); words += q.svg; q.items.forEach((v) => box.push([v.x1, v.y1, v.x2, v.y2])); }
    /* the rings open out from the middle of the free space */
    const z1 = high ? ty + th + s0 : 0, z2 = high ? H - M - i0 : ty, N = Math.round(W / 41), sx = W / N, m = Math.round(H / sx), sy = H / m, r0 = Math.min(sx, sy) / 2, cx = W * R.art.pick([0.5, 0.5, 0.32, 0.68]), cy = (z1 + z2) / 2, len = Math.max(210, Math.min(340, (z2 - z1) * 0.5)); let g = '';
    const hush = (x, y) => { let q = 1e9; for (const [a, b, c, e] of box) q = Math.min(q, Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - e))); const v = Math.max(0, Math.min(1, 1 - (q - 26) / 110)); return v * v * (3 - 2 * v); };
    for (let j = 0; j < m; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) * sx, y = (j + 0.5) * sy, q = Math.hypot(x - cx, y - cy) / len; g += O(x, y, r0 * (0.2 + 0.72 * (0.5 + 0.5 * Math.cos(q * 2 * Math.PI))), C.mix(bg, inks[[1, 0, 2][Math.floor(q + 0.5) % 3]], 1 - 0.84 * hush(x, y))); }
    return wrapSvg(bg, g + words);
  }

  /* 8. Overprint: large plain shapes in transparent inks, with a strict grid of type */
  styles.overprint = { name: 'Overprint', ground: [], palettes: ['linen', 'cyanotype', 'bone', 'rosewood', 'mint', 'lemon', 'sky', 'lilac', 'brick'], make(d, R, p, seed) {
    /* codes chosen by hand keep their drawing. Among the rest, half of the plain circles and arches stay, and new drawings take the place of everything else */
    const mode = R.art.i(0, 3), q0 = SZ.rng(`${seed}:overprint:new-pick`), stay = ['x739', 'gdjm', 'rewr', 'tbd3', 'j264', '42dd'].includes(seed) || (mode % 3 === 0 && q0.chance(0.5)), kind = stay ? '' : q0.pick(['giant', 'rings', 'petals', 'nested', 'grids']), night = !stay && q0.chance(0.22), bleed = kind === 'giant' || kind === 'rings'; if (night) return dotted(d, R, p);
    const L = lines(d), bg = C.L(p.bg) > 0.86 ? p.bg : C.mix(p.bg, '#fffdf6', 0.72), ink = C.on(bg, [p.dark], 7), tf = R.type.pick(['schibsted', 'schibsted', 'bricolage', 'bricolage', 'archivo', 'archivo', 'sofia', 'sofia', 'league', 'bodoni']), sf = 'schibstedm', M = 58, tight = tf === 'league' || tf === 'sofia', inks = R.colour.shuffle([p.a, p.c, p.b, p.bg].filter((c) => C.contrast(c, bg) > 1.35 && c !== ink)); while (inks.length < 3) inks.push(C.shift(inks[0] || p.a, 0.12 * (SZ.tones.now ? inks.length : 1), 0, SZ.tones.now ? 0 : 70 * inks.length));
    const cs = 3, gx = (W - 2 * M) / Math.max(2, [L.when, L.where, L.fine].filter((q) => q.length).length), over = [d.kicker, ...L.support].filter(Boolean), info = (y) => { const cells = [L.when, L.where, L.fine].filter((q) => q.length); let o = '', y2 = y; const cz = cellSize(cells, sf, 28, gx - 24); cells.forEach((q, i) => { const x = M + i * gx; const s = SZ.para(q, { font: sf, size: cz, x, y: y + 24, width: gx - 24, lead: 1.32, fill: ink }); o += B(x, y, gx - 18, 4, ink) + s.svg; y2 = Math.max(y2, s.y2); }); return { svg: o, y2 }; };
    const mk = (y, fill) => SZ.rag(d.title, { font: tf, x: M, y, width: W - 2 * M, maxH: 330 * Y, maxLines: 4, maxSize: (tight ? 230 : 160) * Math.max(1, Y), lead: tight ? 0.88 : 0.96, track: tight ? 0 : -0.025, fill }); const t0 = mk(0), th = t0.y2 - t0.y1, i0 = info(0).y2, s0 = over.length ? SZ.para(over, { font: sf, size: 31, x: M, y: 0, width: W - 2 * M, lead: 1.3 }).y2 : 0, high = R.layout.chance(0.5) && !bleed;
    let g = ''; const ty = high ? M : H - M - i0 - 46 - th - (s0 ? s0 + 32 : 0), a1 = high ? M + th + 40 + (s0 ? s0 + 32 : 0) : M, a2 = high ? H - M - i0 - 44 : ty - 44, ah = a2 - a1, aw = W - 2 * M; let art = ''; const mul = 'style="mix-blend-mode:multiply"';
    /* near-white ink vanishes when multiplied, so it is laid on again as a veil that lightens what it crosses */
    const pale = (f) => C.L(f) > 0.94; let veil = '';
    if (kind) {
      const turn = R.art.i(0, 3), dot = (x, y, r, f, m) => { art += O(x, y, r, f, m); };
      const byL = inks.slice(0, 3).sort((a, b) => C.contrast(b, bg) - C.contrast(a, bg));
      if (kind === 'grids') { const N = 9, u = aw / N, rr = Math.max(3, Math.round(ah / u)), ix = u * 0.24, sx = (aw - ix) / N, sy = (ah - ix) / rr, R0 = Math.min(sx, sy), X0 = M + ix / 2, Y0 = a1 + ix / 2; const f1 = (x, y) => (turn % 2 ? y : (x + y) / 2); for (let j = 0; j < rr; j++) for (let i = 0; i < N; i++) dot(X0 + (i + 0.5) * sx, Y0 + (j + 0.5) * sy, R0 * (0.13 + 0.37 * f1(i / (N - 1), j / (rr - 1))), byL[0], mul); for (let j = 1; j < rr; j++) for (let i = 1; i < N; i++) dot(X0 + i * sx, Y0 + j * sy, R0 * (0.13 + 0.37 * (1 - f1((i - 0.5) / (N - 1), (j - 0.5) / (rr - 1)))), byL[1], mul); }
      else if (kind === 'nested') { const N = 9, rr = Math.max(3, Math.round(ah / (aw / N))), sx = aw / N, sy = ah / rr, R0 = Math.min(sx, sy), f = (x, y) => (turn % 2 ? Math.min(1, Math.hypot(x - 0.5, (y - 0.5) * ah / aw) * 1.75) : (x + y) / 2); for (let j = 0; j < rr; j++) for (let i = 0; i < N; i++) { const v = f(i / (N - 1), j / (rr - 1)), x = M + (i + 0.5) * sx, y = a1 + (j + 0.5) * sy; dot(x, y, R0 * (0.12 + 0.36 * v), byL[0], mul); dot(x, y, R0 * (0.12 + 0.36 * (1 - v)), byL[1], mul); } }
      else if (kind === 'giant') { const w = W, h = a2, cir = (x, y, r, i) => { const f = inks[i % 3]; dot(x, y, r, f, mul); if (pale(f)) veil += O(x, y, r, f, 'opacity="0.45"'); }; const r = w * 0.36, s = r * 1.44; if (turn % 2) { [[-1, 0], [0, 0], [1, 0]].forEach(([x], i) => { cir(w / 2 + x * s, h - r, r, i); }); [[-0.5], [0.5]].forEach(([x], i) => cir(w / 2 + x * s, h - r - s * 0.866, r, i + 2)); } else { cir(w * 0.5, h - r * 1.0, r * 1.0, 0); cir(w * 0.5 - s * 0.5, h - r - s * 0.5, r, 1); cir(w * 0.5 + s * 0.5, h - r - s * 0.5, r, 2); } }
      else if (kind === 'rings') { const w = W, h = a2, N = 11, p0 = Math.hypot(w, h) / (N + 1.5), arc = (cx, cy, f) => { let q = ''; for (let i = 0; i < N; i++) { const r2 = (i + 1) * p0, r1 = r2 - p0 / 2; q += `M${n(cx - r2)} ${n(cy)}A${n(r2)} ${n(r2)} 0 1 1 ${n(cx + r2)} ${n(cy)}A${n(r2)} ${n(r2)} 0 1 1 ${n(cx - r2)} ${n(cy)}ZM${n(cx - r1)} ${n(cy)}A${n(r1)} ${n(r1)} 0 1 0 ${n(cx + r1)} ${n(cy)}A${n(r1)} ${n(r1)} 0 1 0 ${n(cx - r1)} ${n(cy)}Z`; } art += P(q, f, mul); }; const c2 = turn % 2 ? [[0, h], [w, h]] : [[0, 0], [w, h]]; arc(...c2[0], byL[0]); arc(...c2[1], byL[1]); }
      else { /* petals: one quarter-round, turned by rule, then printed again over circles in a second ink */ const c = 4, s = aw / c, rr = Math.max(2, Math.round(ah / s)), sy = ah / rr, leaf = (x, y, w, h, flip, f) => { const over = (d) => { art += P(d, f, mul); if (dark(f)) veil += P(d, f, 'opacity="0.7"'); }; over(flip ? `M${n(x)} ${n(y)}A${n(w)} ${n(h)} 0 0 1 ${n(x + w)} ${n(y + h)}A${n(w)} ${n(h)} 0 0 1 ${n(x)} ${n(y)}Z` : `M${n(x + w)} ${n(y)}A${n(w)} ${n(h)} 0 0 1 ${n(x)} ${n(y + h)}A${n(w)} ${n(h)} 0 0 1 ${n(x + w)} ${n(y)}Z`); }, /* two strong inks print nearly black where they cross, so the petal is laid on again to bring its own colour back */ dark = (f) => C.L(C.hex(C.rgb(f).map((c, i) => c * C.rgb(byL[2])[i]))) < 0.55; for (let j = 0; j < rr; j++) for (let i = 0; i < c; i++) { const x = M + i * s, y = a1 + j * sy; leaf(x, y, s, sy, (i + j) % 2 === 0, byL[turn % 2 ? 0 : (j + i) % 2]); if (turn < 2) dot(x + s / 2, y + sy / 2, Math.min(s, sy) / 2, byL[2], mul); else leaf(x, y, s, sy, (i + j) % 2 === 1, byL[2]); } }
    }
    else if (mode === 0) { /* circles on a measured plan: equal sizes, even overlaps, edges on the margins */
      const cir = (x, y, r, i) => { const f = inks[i % 3], c = `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"`; art += `${c} ${mul}/>`; if (pale(f)) veil += `${c} opacity="0.45"/>`; }, plan = R.art.i(0, 3), lap = R.art.pick([0.72, 0.8]);
      if (plan === 0) { const k = 3, r = Math.min(aw / (2 + (k - 1) * 2 * lap), ah / 2), sy = (ah - 2 * r) / (k - 1), dir = R.art.chance(0.5); for (let i = 0; i < k; i++) cir(M + r + i * ((aw - 2 * r) / (k - 1)), a1 + r + (dir ? i : k - 1 - i) * sy, r, i); }
      else if (plan === 1) { const c = 4, r = aw / (2 + (c - 1) * 2 * lap), rr = Math.max(1, Math.floor((ah / r - 2) / (2 * lap)) + 1), sy = rr > 1 ? (ah - 2 * r) / (rr - 1) : 0; for (let y = 0; y < rr; y++) for (let x = 0; x < c; x++) cir(M + r + x * 2 * r * lap, rr > 1 ? a1 + r + y * sy : a1 + ah / 2, r, x + y); }
      else if (plan === 2) { /* rows laid like brickwork */ const c = 3, r = aw / (2 + (c - 0.5) * 2 * lap), rr = Math.max(2, Math.floor((ah / r - 2) / (1.732 * lap)) + 1), q = Math.min(r, ah / (2 + (rr - 1) * 1.732 * lap)), sx = (aw - 2 * q) / (c - 0.5), sy = (ah - 2 * q) / (rr - 1); for (let y = 0; y < rr; y++) for (let x = 0; x < c; x++) cir(M + q + (x + (y % 2) / 2) * sx, a1 + q + y * sy, q, x + y * 2); }
      else { const r = Math.min(ah / (2 + 1.732 * lap), aw / (2 + 2 * lap)), cx = M + aw / 2, cy = a1 + ah / 2, d2 = r * lap; const up2 = R.art.chance(0.5) ? 1 : -1, h2 = d2 * 1.732; [[-d2, h2 / 2 * up2], [d2, h2 / 2 * up2], [0, -h2 / 2 * up2]].forEach(([x, y], i) => cir(cx + x, cy + y, r, i)); } }
    else if (mode === 1) { const c = Math.max(3, Math.round(aw / (ah / R.art.pick([2, 3])))), s = aw / c, rr = Math.round(ah / s), sy = ah / rr; for (let r = 0; r < rr; r++) for (let q = 0; q < c; q++) { const x = M + q * s, y = a1 + r * sy, u = R.art.i(0, 6), f = inks[(r * 2 + q + R.art.i(0, 1)) % 3], f2 = inks[(r + q * 2 + 1) % 3]; const arc = (X, Y, A1, B1, C1, D1) => P(`M${n(X)} ${n(Y)}L${n(A1)} ${n(B1)}A${n(s)} ${n(sy)} 0 0 1 ${n(C1)} ${n(D1)}Z`, f, mul);
        if (u === 0) art += arc(x, y + sy, x, y, x + s, y + sy); else if (u === 1) art += arc(x, y, x + s, y, x, y + sy); else if (u === 2) art += P(`M${n(x)} ${n(y + sy / 2)}A${n(s / 2)} ${n(sy / 2)} 0 0 1 ${n(x + s)} ${n(y + sy / 2)}Z`, f, mul) + P(`M${n(x)} ${n(y + sy)}A${n(s / 2)} ${n(sy / 2)} 0 0 1 ${n(x + s)} ${n(y + sy)}Z`, f2, mul); else if (u === 3) art += B(x, y, s, sy, f2) + `<ellipse cx="${n(x + s / 2)}" cy="${n(y + sy / 2)}" rx="${n(Math.min(s, sy) * 0.36)}" ry="${n(Math.min(s, sy) * 0.36)}" fill="${bg}"/>`; else if (u === 4) art += P(`M${n(x)} ${n(y)}L${n(x + s)} ${n(y + sy)}H${n(x)}Z`, f, mul); else if (u === 5) art += arc(x + s, y + sy, x, y + sy, x + s, y) + O(x + s * 0.74, y + sy * 0.74, s * 0.12, bg); else art += [0, 1, 2, 3].map((i) => B(x, y + (i * sy) / 4, s, sy / 8, f)).join(''); } }
    else if (mode === 2) { /* level meters: every bar and segment sits on one shared grid */
      const N = R.art.pick([9, 11, 13]), s = aw / N, bw = s * 0.72, kind = R.art.i(0, 1), f1 = R.art.r(0.35, 0.6), f2 = R.art.r(0.9, 1.5), ph = R.art.r(0, 6), level = (i) => 0.5 + 0.3 * Math.sin(i * f1 + ph) + 0.18 * Math.sin(i * f2 + ph * 2);
      if (kind === 0) { const seg = Math.max(8, Math.round(ah / (s * 0.42))), sh = ah / seg, sgH = sh * 0.72; for (let i = 0; i < N; i++) { const lv = Math.max(3, Math.min(seg - 2, Math.round(level(i) * seg))), x = M + i * s + (s - bw) / 2, bar = (q, f) => { art += B(x, a2 - (q + 1) * sh + (sh - sgH) / 2, bw, sgH, f, n(Math.min(sgH / 2, 7))); }; for (let q = 0; q < lv; q++) bar(q, inks[q < seg * 0.45 ? 0 : q < seg * 0.7 ? 1 : 2]); bar(Math.min(seg - 1, lv + 1), inks[2]); } }
      else { const u = ah / 24, mid = a1 + ah / 2; for (let i = 0; i < N; i++) { const h = Math.max(3, Math.min(12, Math.round(level(i) * 12))), x = M + i * s + (s - bw) / 2; [[h, 0], [Math.round(h * 0.62), 1], [Math.round(h * 0.28), 2]].forEach(([q, k]) => { if (q > 0) art += B(x, mid - q * u, bw, 2 * q * u, inks[k], n(bw / 2)); }); } } }
    else { /* half-rainbows whose centres sit a whole number of rings apart, so the lines mesh */
      const alt = R.art.chance(0.5), step = R.art.pick([5, 6]), s = Math.min(alt ? ah / 2 : ah, aw / (2 + (2 * step) / 8)), two = !alt && ah >= 1.9 * s, pit = s / 8, cx = M + aw / 2, base = alt || two ? a1 + ah / 2 : a1 + ah / 2 + s / 2; let q = ''; for (let i = 0; i < 8; i++) { const r2 = s - i * pit, r1 = r2 - pit / 2; q += `M${n(-r2)} 0A${n(r2)} ${n(r2)} 0 0 1 ${n(r2)} 0H${n(r1)}A${n(r1)} ${n(r1)} 0 0 0 ${n(-r1)} 0Z`; }
      const half = (k, dn, f) => { art += `<g ${mul} transform="translate(${n(cx + (k - 1) * step * pit)} ${n(base)})${dn ? ' scale(1 -1)' : ''}">${P(q, f)}</g>`; if (pale(f)) veil += `<g opacity="0.45" transform="translate(${n(cx + (k - 1) * step * pit)} ${n(base)})${dn ? ' scale(1 -1)' : ''}">${P(q, f)}</g>`; }; for (let k = 0; k < 3; k++) { half(k, alt && k === 1, inks[k]); if (two) half(k, true, inks[(k + 1) % 3]); } }
    g += A.clip(bleed ? `M0 0H${W}V${n(a2)}H0Z` : `M${M} ${n(a1)}h${aw}v${n(ah)}h${-aw}Z`, art + veil); const t = mk(0, ink); g += G(`translate(0 ${n(ty - t.y1)})`, t.svg); if (s0) g += SZ.para(over, { font: sf, size: 31, x: M, y: ty + th + 32, width: W - 2 * M, lead: 1.3, fill: ink }).svg; g += info(H - M - i0).svg;
    return wrapSvg(bg, `<g style="isolation:isolate"><rect width="${W}" height="${H}" fill="${bg}"/>${g}</g>`);
  } };

  /* 9. Glow: a mesh gradient with real grain, and a quiet editorial headline */
  let grain;
  const grainURL = () => { if (grain) return grain; const c = document.createElement('canvas'); c.width = c.height = 300; const x = c.getContext('2d'), im = x.createImageData(300, 300), q = SZ.rng('grain'); for (let i = 0; i < im.data.length; i += 4) { const v = Math.max(0, Math.min(255, 128 + (q.f() + q.f() + q.f() - 1.5) * 150)); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); return (grain = c.toDataURL('image/png')); };
  SZ.mesh = function (R, cols, w, h) {
    const pts = cols.map((c, i) => ({ x: R.r(-0.05, 1.05), y: ((i + R.r(0.1, 0.9)) / cols.length) * 1.33, c: C.lab(c), s: R.r(0.7, 1.4) })), a = R.r(0.08, 0.2), b = R.r(0, 6), e = R.r(0, 6), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d'), im = ctx.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let x = i / w, y = (j / h) * 1.33; const X = x + a * Math.sin(y * 4.2 + b), Y = y + a * Math.sin(x * 4.8 + e); let t = 0, l = 0, m = 0, k = 0; for (const p of pts) { const q = p.s / Math.pow((X - p.x) ** 2 + (Y - p.y) ** 2 + 0.012, 1.7); t += q; l += q * p.c[0]; m += q * p.c[1]; k += q * p.c[2]; } const c = C.unlab([l / t, m / t, k / t]), o = (j * w + i) * 4; for (let z = 0; z < 3; z++) im.data[o + z] = Math.max(0, Math.min(1, c[z])) * 255 + R.f() * 1.2; im.data[o + 3] = 255; }
    ctx.putImageData(im, 0, 0); return { url: cv.toDataURL('image/png'), at: (x, y) => { const q = ctx.getImageData(Math.min(w - 1, x * w), Math.min(h - 1, y * h), 1, 1).data; return C.hex([q[0] / 255, q[1] / 255, q[2] / 255]); } };
  };
  styles.glow = { name: 'Glow', palettes: ['plum', 'ultramarine', 'lagoon', 'clay', 'tomato', 'dusk', 'midnight', 'pine', 'rosewood', 'sky'], make(d, R, p) {
    const L = lines(d), dark = p.isDark, tf = R.type.pick(['abril', 'gloock', 'bodoni', 'rozha', 'bodoni', 'dmserif']), sf = R.type.pick(['schibstedm', 'josefin']), M = 62;
    /* the headline zone is held to one tone so contrast never depends on luck */
    const base = p.bg, cols = [base, ...R.colour.shuffle([p.a, p.c, p.b]), base, C.shift(base, dark ? -0.06 : 0.04)], mesh = SZ.mesh(R.art, cols, 150, 200), high = R.layout.chance(0.5); const text = C.on(base, [p.ink, dark ? '#fffaf0' : '#14110d'], 7), id = SZ.id(), gid = SZ.id();
    const mk = (y) => SZ.rag(d.title, { font: tf, x: M, y, width: W - 2 * M, maxH: 400 * Y, maxLines: 4, maxSize: 190 * Math.max(1, Y), lead: 0.94, track: -0.012, fill: text }), t0 = mk(0), th = t0.y2 - t0.y1, over = [d.kicker].filter(Boolean); const foot = [L.when, L.where, L.fine].filter((q) => q.length), cw = (W - 2 * M) / Math.max(2, foot.length); const info = (y) => { let o = '', y2 = y; const cz = cellSize(foot, sf, 28, cw - 26); foot.forEach((q, i) => { const s = SZ.para(q, { font: sf, size: cz, x: M + i * cw, y, width: cw - 26, lead: 1.34, fill: text }); o += s.svg; y2 = Math.max(y2, s.y2); }); return { svg: o, y2 }; }, f0 = info(0).y2, fy = H - M - f0;
    const sup = (y) => SZ.para(L.support, { font: sf, size: 33, x: M, y, width: W - 2 * M, lead: 1.32, fill: text }), s0 = L.support.length ? sup(0).y2 + 30 : 0, ty = high ? M + (over.length ? 58 : 0) : fy - 70 - th - s0; let g = `<g data-flat="1"><image href="${mesh.url}" x="-4" y="-4" width="${W + 8}" height="${H + 8}" preserveAspectRatio="none"/>`;
    const sh = R.art.pick([1, 1, 2, 3]), z1 = high ? ty + th + s0 + 52 : M + (over.length ? 66 : 0), z2 = high ? fy - 56 : ty - 52, zc = (z1 + z2) / 2, zr = Math.min(345, (z2 - z1) / 2), sc = R.colour.shuffle([p.a, p.b, p.c]), sx = Math.max(M + zr, Math.min(W - M - zr, W * R.layout.r(0.3, 0.7))); const lg = (i, c1, c2, rot) => `<linearGradient id="${i}" gradientTransform="rotate(${rot} .5 .5)"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
    const gi = SZ.id(); let shape = lg(gi, sc[0], sc[1], R.art.i(30, 150)); if (sh === 1) for (let i = 0; i < 7; i++) shape += G(`translate(${n(sx)} ${n(zc)}) rotate(${n(i * 25.7)})`, `<ellipse rx="${n(zr * 0.34)}" ry="${n(zr)}" fill="url(#${gi})" opacity=".42"/>`); else if (sh === 2) { const k = R.art.i(6, 9), bw = (W - 2 * M) / k; for (let i = 0; i < k; i++) shape += `<rect x="${n(M + i * bw)}" y="${n(z1)}" width="${n(bw + 0.5)}" height="${n(z2 - z1)}" fill="url(#${gi})"/>`; } else for (let i = 5; i >= 0; i--) shape += O(sx, zc + zr * 0.05 * (5 - i), zr * (0.25 + i * 0.15), i % 2 ? `url(#${gi})` : C.mix(sc[2], sc[1], i / 6));
    const sid = SZ.id(), q1 = high ? 0 : ty - 90, q2 = high ? ty + th + s0 + 60 : H; const veil = `<linearGradient id="${sid}" x2="0" y2="1"><stop offset="0" stop-color="${base}" stop-opacity="${high ? 0.94 : 0}"/><stop offset="${high ? 0.72 : 0.24}" stop-color="${base}" stop-opacity=".92"/><stop offset="1" stop-color="${base}" stop-opacity="${high ? 0 : 0.95}"/></linearGradient><rect y="${n(q1)}" width="${W}" height="${n(q2 - q1)}" fill="url(#${sid})"/>`; const fid = SZ.id(), footVeil = high ? `<linearGradient id="${fid}" x2="0" y2="1"><stop offset="0" stop-color="${base}" stop-opacity="0"/><stop offset=".45" stop-color="${base}" stop-opacity=".9"/><stop offset="1" stop-color="${base}"/></linearGradient><rect y="${n(fy - 110)}" width="${W}" height="${n(H - fy + 110)}" fill="url(#${fid})"/>` : '';
    g += veil + footVeil + shape + `<pattern id="${gid}" width="300" height="300" patternUnits="userSpaceOnUse"><image href="${grainURL()}" width="300" height="300"/></pattern><rect width="${W}" height="${H}" fill="url(#${gid})" style="mix-blend-mode:soft-light" opacity=".62"/></g>`;
    if (over.length) g += T(d.kicker, { font: sf, size: 29, x: M, y: high ? M + 22 : M + 22, fill: high ? text : C.on(mesh.at(0.15, 0.06), [text, '#14110d', '#fffaf0'], 5), maxW: W - 2 * M }).svg; g += G(`translate(0 ${n(ty - t0.y1)})`, t0.svg); if (s0) g += sup(ty + th + 30).svg; g += info(fy).svg;
    return wrapSvg(base, `<g style="isolation:isolate">${g}</g>`);
  } };

  SZ.faces = Object.fromEntries('grenze pirata unifrak germania marcellus federo josefin anton league bigshoulders sofia archivo alfa bowlby holtwood ultra abril gloock rozha bodoni caprasimo limelight chango bricolage schibsted schibstedm barlow dmmono martian spectral dmserif gabarito gabaritom rubik'.split(' ').map((f) => [f, `fonts/${f}.woff`]));

  /* the sheets: drawing units, then what they come out as. A poster is the shape every code was judged in. */
  SZ.sizes = {
    square: { name: 'Square', w: 1080, h: 1080, px: [1080, 1080] },
    post: { name: '4:5', note: 'Instagram post', w: 960, h: 1200, px: [1080, 1350] },
    story: { name: '9:16', note: 'Instagram story', w: 900, h: 1600, px: [1080, 1920] },
    letter: { name: '8.5 × 11', w: 927, h: 1200, inch: [8.5, 11], px: [2550, 3300] },
    tabloid: { name: '11 × 17', w: 900, h: 1391, inch: [11, 17], px: [2200, 3400] },
    poster: { name: '18 × 24', w: 900, h: 1200, inch: [18, 24], px: [2700, 3600] },
  };

  /* seed -> independent streams, so one part can later be locked while the rest changes */
  SZ.make = function (style, data, seed, size, mine) { const z = SZ.sizes[size || 'poster']; W = SZ.W = z.w; H = SZ.H = z.h; X = W - 900; Y = H / 1200; const tidy = (l) => (l || []).map((v) => v.trim()).filter(Boolean); data = { topics: [], ...data, title: data.title.trim(), kicker: (data.kicker || '').trim(), support: tidy(data.support), when: tidy(data.when), where: tidy(data.where), fine: tidy(data.fine) }; const st = styles[style], s = (k) => SZ.rng(seed + ':' + style + ':' + k), R = { type: s('type'), layout: s('layout'), art: s('art'), colour: s('colour') }; const held = (SZ.tones.held = SZ.tones.kept.includes(`${style}-${seed}`)), quiet = data.topics.includes('quiet'), name = R.colour.pick(quiet && !held ? SZ.quiet : st.palettes); if (quiet) data.topics = ['garden']; const chosen = !!mine && !!mine.length; SZ.tones.now = chosen ? (held ? mine : s('order').shuffle(mine)) : quiet && !held ? s('order').shuffle(SZ.sets[name]) : null; SZ.still = quiet;
    /* chosen colours take turns leading, so a dark one needs dark sets to choose from, even in a style that is usually pale */
    const pool = held || st.ground ? st.palettes : [...new Set([...st.palettes, ...SZ.palettes.filter((k) => SZ.sets[k].length === 5)])], own = chosen && SZ.tones.pick(pool.map((k) => SZ.sets[k]), s('own'), st.ground); return { svg: st.make(data, R, SZ.palette(name, R.colour, 1, own), seed), palette: name, seed, style }; };
})();
