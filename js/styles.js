/* The poster styles. Each takes the sorted text and a seed, and returns finished SVG. */
(function () {
  const SZ = window.SZ, C = SZ.colour, A = SZ.art, n = SZ.n, W = 900, H = 1200, { P, S, O, B, G } = A;
  const styles = (SZ.styles = {});
  const up = (s) => s.toUpperCase();
  const T = SZ.text;
  const lines = (d) => ({ when: d.when || [], where: d.where || [], fine: d.fine || [], support: d.support || [] });
  /* words joined by a drawn ornament instead of a typed bullet */
  function row(parts, o) {
    parts = parts.filter(Boolean); const gap = o.gap || o.size * 0.95; let size = o.size;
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

  /* 1. Engraved: blackletter, scrollwork and a cut-paper landscape */
  styles.engraved = { name: 'Engraved', palettes: ['meadow', 'mint', 'sky', 'rosewood', 'linen', 'mustard', 'lilac', 'brick'], make(d, R, p) {
    const L = lines(d), type = R.type.pick([['grenze', 'federo'], ['pirata', 'marcellus'], ['unifrak', 'marcellus'], ['germania', 'josefin']]), k = R.layout.i(0, 2);
    const ink = p.isDark ? p.light : p.dark, bg = p.isDark ? p.light : p.bg, acc = p.isDark ? p.bg : C.on(bg, [p.a, p.c, p.ink], 2.6), inkT = C.on(bg, [p.isDark ? p.dark : p.ink, p.dark], 6);
    let g = '', y = 128;
    if (d.kicker) { const t = T(d.kicker, { font: type[1], size: 27, x: W / 2, y: y, anchor: 'm', maxW: 560, track: 0.03 }); const half = Math.max(150, t.w / 2); g += P(SZ.d(SZ.map(SZ.dice(t.cmds, 6), (x, yy) => { const u = (x - W / 2) / half; return [x, yy + 20 * u * u - 8]; })), inkT); y += 24; }
    g += G(`translate(${W / 2} ${y + 40})`, A.flourish(R.layout.r(330, 420), acc, k % 2)); y += 84;
    const t = SZ.rag(d.title, { font: type[0], x: W / 2, y, width: 740, maxH: 250, maxLines: 2, maxSize: 190, lead: 0.86, anchor: 'm', fill: inkT }); g += t.svg; y = t.y2 + 34;
    if (L.support.length) { const s = row(L.support, { font: type[1], size: 39, x: W / 2, y: y + 28, anchor: 'm', maxW: 700, fill: acc, sep: acc }); g += s.svg; y = s.y2 + 26; }
    if (L.when.length) { const s = row(L.when, { font: type[1], size: 40, x: W / 2, y: y + 28, anchor: 'm', maxW: 700, fill: C.on(bg, [acc, inkT], 3), mark: starMark(inkT) }); g += s.svg; y = s.y2 + 14; }
    if (L.where.length) { const s = row(L.where, { font: type[1], size: 32, x: W / 2, y: y + 27, anchor: 'm', maxW: 690, fill: inkT, mark: starMark(acc) }); g += s.svg; y = s.y2 + 10; }
    if (L.fine.length) { const s = row(L.fine, { font: type[1], size: 26, x: W / 2, y: y + 24, anchor: 'm', maxW: 660, fill: inkT, mark: starMark(acc) }); g += s.svg; y = s.y2 + 12; }
    const top = Math.max(y + 50, 520); g += G(`translate(${W / 2} ${y + 26})`, A.divider(190, acc));
    const pale = C.L(bg) > 0.93 ? p.b : '#fffdf6', deep = C.on(bg, [p.dark], 6), mid0 = C.L(acc) < 0.75 ? acc : C.shift(acc, -0.15), mid = C.contrast(mid0, deep) < 1.9 ? C.mix(p.a, deep, 0.25) : mid0;
    const scene = A.scene(R.art.pick(A.sceneKinds), R.art, 28, top, W - 56, H - 28 - top, { sky: bg, far: C.mix(mid, bg, 0.35), mid, dark: C.on(bg, [p.dark], 6), light: C.contrast(pale, bg) > 1.08 ? pale : C.mix(bg, '#ffffff', 0.7), sun: C.on(bg, warm([p.c, p.a, p.b].filter((c) => c !== acc && C.contrast(c, mid) > 1.25)).concat(p.b), 1.3) }, { sun: true, guest: d.topics.includes('cat') ? 'cat' : null });
    return wrapSvg(bg, A.clip(`M42 42H${W - 42}V${H - 42}H42Z`, scene) + A.frame(28, C.on(bg, [p.dark], 6), k) + g);
  } };

  /* 2. Sunrise: rays, a torn-edge sun and spiral clouds in three inks */
  styles.sunrise = { name: 'Sunrise', palettes: ['forest', 'midnight', 'oxblood', 'lagoon', 'plum', 'pine', 'ultramarine', 'tomato', 'clay'], make(d, R, p) {
    const L = lines(d), bg = p.isDark ? p.bg : p.dark, pale = p.light, acc = C.on(bg, [p.a, p.b, p.c], 3.6); const [tf, sf] = R.type.pick([['unifrak', 'marcellus'], ['grenze', 'marcellus'], ['limelight', 'josefin'], ['germania', 'federo'], ['abril', 'josefin'], ['caprasimo', 'barlow']]);
    const right = R.layout.chance(0.6), cx = W * (right ? R.layout.r(0.4, 0.5) : R.layout.r(0.5, 0.6)), r = R.layout.r(400, 450), cy = H + r - R.layout.r(395, 425);
    let g = '', rays = ''; const N = R.layout.i(15, 21); const off = R.layout.f();
    for (let i = 0; i < N; i++) { const a = -Math.PI + ((i + off) / N) * Math.PI; rays += `M${n(cx + (r + 40) * Math.cos(a))} ${n(cy + (r + 40) * Math.sin(a))}L${n(cx + 1700 * Math.cos(a))} ${n(cy + 1700 * Math.sin(a))}`; }
    g += S(rays, pale, 3);
    const title = SZ.rag(d.title, { font: tf, x: right ? W - 90 : 90, y: 190, width: 600, maxH: 330, maxLines: 4, maxSize: 158, lead: tf === 'abril' || tf === 'caprasimo' ? 0.95 : 0.84, anchor: 'l', fill: pale });
    const tx = right ? W - 90 - (title.x2 - title.x1) : 90, dx = tx - title.x1; const ty = 190;
    let head = G(`translate(${n(dx)} 0)`, title.svg), hb = title.y2;
    if (d.kicker) head += T(d.kicker, { font: sf, size: 30, x: tx, y: ty - 26, fill: acc, maxW: W - tx - 80 }).svg;
    if (L.support.length) { const s = SZ.para(L.support, { font: sf, size: 34, x: tx, y: hb + 26, width: Math.max(320, W - tx - 80), lead: 1.25, fill: acc }); head += s.svg; hb = s.y2; }
    const bank = (x0, y0, w, s) => { let o = '', q = ''; const k = Math.round(w / (46 * s)); for (let row = 2; row >= 0; row--) for (let i = 0; i < k; i++) { const t = (i + 0.5) / k, hump = Math.sin(Math.PI * t); if (row > hump * 2.7) continue; const rr = s * R.art.r(26, 44) * (0.75 + hump * 0.35); const x = x0 + t * w + R.art.r(-9, 9), y = y0 - rr * 0.7 - row * 46 * s * (0.6 + hump * 0.5); o += O(x, y, rr, acc) + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="none" stroke="${bg}" stroke-width="3"/>` + S(A.spiral(x, y, rr * 0.8, 2.6, R.art.chance(0.5) ? 1 : -1, R.art.r(0, 6)), bg, rr * 0.13, 'stroke-linecap="round"'); }
      let rain = ''; for (let i = 0; i < w * 0.3; i++) { const xx = x0 + 12 + R.art.f() * (w - 24), yy = y0 + 16 + Math.pow(R.art.f(), 1.3) * 210; rain += A.cd(xx, yy, 2); } return A.clip(`M${n(x0 - 60)} ${n(y0 - 400)}H${n(x0 + w + 60)}V${n(y0)}H${n(x0 - 60)}Z`, o) + S(`M${n(x0 - 8)} ${n(y0)}H${n(x0 + w + 8)}`, acc, 4) + P(rain, acc); };
    const free = Math.min(Math.max(hb + 232, 640), 800), supW = L.support.length ? Math.max(...L.support.map((s) => SZ.outline(sf, s, 0).w * 0.34)) : 0, gapR = W - 20 - (Math.max(title.x2 + dx, tx + supW) + 50); g += right ? (tx > 190 ? bank(20, R.layout.r(400, 480), Math.min(tx - 70, 270), 0.9) : '') + bank(W - 20 - 440, free, 440, 1.1) : (gapR > 130 ? bank(W - 20 - Math.min(gapR, 280), R.layout.r(300, 400), Math.min(gapR, 280), 0.9) : '') + bank(20, free, 420, 1.1);
    /* rays and rain are knocked out around the words */
    g += head.replace(/<path d="([^"]+)" fill="[^"]+"\/>/g, (m, q) => S(q, bg, 30, 'stroke-linejoin="round"')) + head; g += P(A.jag(R.art, cx, cy, r + 44, 24, 16), pale) + O(cx, cy, r, bg);
    let y = H - 218; const st = starMark(acc, 8, 0.45), chord = (yy) => { const h = Math.sqrt(Math.max(0, r * r - (cy - yy) ** 2)) - 34, l = Math.max(56, cx - h), q = Math.min(W - 56, cx + h); return [(l + q) / 2, q - l]; }, [mx, mw] = chord(y + 26); g += G(`translate(${n(mx)} ${y})`, A.divider(Math.min(500, mw - 90), acc)); y += 56;
    const foot = []; if (L.when.length) foot.push([L.when.map(up), 38, pale]); if (L.where.length) foot.push([L.where.map(up), 29, pale]); if (L.fine.length) foot.push([L.fine.map(up), 21, acc]);
    if (!foot.length && !L.support.length) foot.push([[up(d.title)], 28, pale]);
    foot.forEach(([parts, size, col]) => { const s = row(parts, { font: sf, size, x: mx, y, anchor: 'm', maxW: Math.min(640, mw), fill: col, mark: st }); g += s.svg; y += size * 1.02 + 12; });
    return wrapSvg(bg, g + S(`M12 12H${W - 12}V${H - 12}H12Z`, pale, 24));
  } };

  /* 3. Incline: everything sits on one slope, with extruded slab letters */
  styles.incline = { name: 'Incline', palettes: ['cyanotype', 'bone', 'linen', 'lemon', 'mint', 'mustard', 'sky', 'brick', 'lilac'], make(d, R, p) {
    const L = lines(d), bg = p.bg, ink = p.ink, acc = C.on(bg, [p.a, p.c, p.b], 2), k = R.layout.r(0.3, 0.42) * (R.layout.chance(0.75) ? -1 : 1), tf = R.type.pick(['alfa', 'holtwood', 'ultra', 'bowlby', 'anton']), sf = R.type.pick(['league', 'barlow', 'sofia']);
    const cx = W / 2, sk = `matrix(1 ${n(k * 100) / 100} 0 1 0 ${n(-k * cx)})`;
    const t = SZ.stack(up(d.title), { font: tf, x: 78, y: 0, width: 720, maxH: 380, maxLines: 3, gap: 52, track: 0.015, ratio: 1.8 });
    let below = '', y = t.y2 + 42; const sup = L.support.length ? SZ.para([L.support.map(up).join(' / ')], { font: tf === 'anton' ? 'alfa' : tf, size: 34, x: 78, y: t.y2 + 46, width: 740, fill: ink }) : null; if (sup) { below += sup.svg; y = sup.y2 + 26; }
    [L.when, L.where].forEach((q) => { if (q.length) { const s = row(q.map(up), { font: sf, size: 45, x: 78, y: y + SZ.capH(sf, 45), maxW: 740, fill: C.on(bg, [acc, ink], 3) }); below += s.svg; y = s.y2 + 15; } });
    if (L.fine.length) { const s = row(L.fine.map(up), { font: sf, size: 30, x: 78, y: y + SZ.capH(sf, 30) + 2, maxW: 740, fill: ink }); below += s.svg; y = s.y2; }
    const hh = y, y0 = H * 0.5 - hh * 0.5 + 20; const deep = R.layout.i(11, 16), dir = k < 0 ? 1 : -1; let title = '';
    for (const it of t.items) { let ex = ''; const small = it.h < 105, dp = small ? 7 : deep; for (let i = dp; i > 0; i--) ex += `<use href="#ID" x="${n(i * 1.5 * dir)}" y="${n(i * 0.9)}"/>`; const id = SZ.id(); title += `<g fill="${ink}"><path id="${id}" d="${it.d}"/>${ex.replace(/ID/g, id)}</g>` + P(it.d, bg) + (small ? '' : A.clip(it.d, A.lines([it.x1, it.y1, it.w, it.h], 6.4, R.art.r(0.9, 1.3), 3.6, ink))) + S(it.d, ink, small ? 2.6 : 3.4, 'stroke-linejoin="round"'); }
    const kicker = d.kicker ? T(up(d.kicker), { font: sf, size: 40, x: 78, y: -30, fill: C.on(bg, [acc, ink], 3), maxW: 700 }).svg : '';
    /* small figures standing on the top line of letters */
    const first = { ...t.items[0], cmds: SZ.dice(t.items[0].cmds, 8) }; let fig = ''; const who = d.topics.includes('cat') ? 'cat' : R.art.pick(['person', 'bird']); const count = who === 'cat' ? 1 : R.art.i(3, 5); const guests = (kk) => { const word = first; const x0 = word.x1 + (d.kicker ? word.w * 0.5 : word.w * 0.08), x1 = word.x2 - 20; for (let i = 0; i < kk; i++) { const x = x0 + ((i + 0.5) / kk) * (x1 - x0) + R.art.r(-10, 10); let top = null; for (const c of first.cmds) if (c.x !== undefined && Math.abs(c.x - x) < 15 && (top === null || c.y < top)) top = c.y; if (top === null) continue; const yy = y0 + top + k * (x - cx); fig += G(`translate(${n(x)} ${n(yy + 2)}) scale(${who === 'person' ? n(R.art.r(0.95, 1.12) * 100) / 100 : 1.15})`, A.silhouettes[who](ink)); } }; guests(count);
    /* two bands of ruled lines with little flags */
    const band = (yc, m) => { let q = '', f = ''; const gap = 13, x0 = -10, x1 = W + 10; for (let i = 0; i < m; i++) q += `M${x0} ${n(yc + i * gap)}H${x1}`; for (let i = 0; i < 6; i++) { const x = (Math.floor(R.art.r(0, 8)) + 0.5) * 100, s = R.art.pick([28, 38, 50]), yy = R.art.chance(0.5) ? yc : yc + (m - 1) * gap; f += P(`M${x} ${n(yy - s / 2)}h${s}v${s}h${-s}Z`, acc); } return S(q, acc, 3.6) + f; };
    const m = 17, upper = y0 - 210 - m * 13, lower = y0 + hh + 60;
    let ghost = ''; for (let i = 0; i < 6; i++) ghost += A.spiral(R.art.r(80, 820), R.art.r(120, 1080), R.art.r(80, 170), 1.3, R.art.chance(0.5) ? 1 : -1, R.art.r(0, 6)); const gid = SZ.id();
    const wash = `<mask id="${gid}"><g fill="none" stroke="#fff" stroke-width="46" stroke-linecap="round"><path d="${ghost}"/></g></mask><g mask="url(#${gid})">${A.lines([0, 0, W, H], 6, -0.8, 1.5, C.mix(bg, ink, 0.32))}</g>`;
    return wrapSvg(bg, wash + G(sk, band(upper, m) + band(lower, m)) + fig + G(sk, G(`translate(0 ${n(y0)})`, kicker + title + below)) + S(`M22 22H${W - 22}V${H - 22}H22Z`, bg, 46) + S(`M26 26H${W - 26}V${H - 26}H26Z`, ink, 5));
  } };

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
    const clear = low ? 0 : Math.min(40, t0.items[t0.items.length - 1].h * 0.2); back += A.setObject(A.objectFor(d.topics, R.art), pal, bc[0], bc[1] + clear, Math.min((bh - clear) / 440, 1.7), R.art.r(-7, 7));
    g += A.clip(`M${M} ${n(boxY1)}h${W - 2 * M}v${n(bh)}h${-(W - 2 * M)}Z`, back);
    const t = SZ.stack(up(d.title), { font: tf, x: M, y: ty, width: W - 2 * M, maxH: maxT, maxLines: 3, gap: 16, ratio: 2.4, fill: col }); const wide = Math.max(...t.items.map((i) => i.w));
    g += t.items.map((i) => S(i.d, bg, 14, 'stroke-linejoin="round"')).join('') + t.svg;
    return wrapSvg(bg, g + A.wear(R.art, bg, 420));
  } };

  /* 5. Cutout: magazine collage with offset blocks and screened objects */
  styles.cutout = { name: 'Cutout', palettes: ['slate', 'ultramarine', 'tomato', 'sky', 'mustard', 'plum', 'lagoon', 'lilac', 'bone', 'clay'], make(d, R, p) {
    const L = lines(d), bg = p.bg, tf = R.type.pick(['league', 'sofia', 'schibsted', 'bricolage', 'anton']), mf = R.type.pick(['dmmono', 'martian']), M = 56, ms = mf === 'martian' ? 17 : 21; const text = p.small(bg), head = p.big(bg, p.ink);
    const artTop = R.layout.chance(0.65); const cols = R.colour.shuffle([p.a, p.b, p.c]).sort((x, y) => (C.contrast(bg, y) > 1.5) - (C.contrast(bg, x) > 1.5));
    const t0 = SZ.rag(d.title, { font: tf, x: M, y: 0, width: W - 2 * M, maxH: 300, maxLines: 3, maxSize: 190, lead: tf === 'league' || tf === 'sofia' || tf === 'anton' ? 0.94 : 1 }), th = t0.y2 - t0.y1;
    let g = ''; const chips = (parts, y) => { let x = M, o = ''; for (const q of parts) { const s = up(q), w = SZ.outline(mf, s, 0.02).w * ms / 100 + 26; if (x > M && x + w > W - M) { x = M; y += ms + 32; } const ww = Math.min(w, W - 2 * M); o += `<rect x="${x}" y="${n(y)}" width="${n(ww)}" height="${ms + 22}" fill="none" stroke="${text}" stroke-width="2.4"/>` + T(s, { font: mf, size: ms, track: 0.02, x: x + 13, y: y + 11 + ms * 0.5 + SZ.capH(mf, ms) / 2, fill: text, maxW: ww - 26 }).svg; x += ww + 12; } return { svg: o, y2: y + ms + 22 }; };
    const tags = [...L.when, ...L.where], c0 = tags.length ? chips(tags, 0).y2 : 0; const body = [...L.support, ...L.fine]; const pr = (y) => SZ.para(body, { font: 'schibstedm', size: 29, x: M, y, width: W - 2 * M - 60, lead: 1.32, fill: text }); const b0 = body.length ? pr(0).y2 : 0;
    const kh = d.kicker ? ms + 26 : 0, blockH = kh + th + (b0 ? 28 + b0 : 0) + (c0 ? 32 + c0 : 0), a1 = artTop ? 0 : M + blockH + 40, a2 = artTop ? H - M - blockH - 44 : H, ah = a2 - a1; let y = artTop ? H - M - blockH : M;
    /* the blocks step across each other; the object breaks out of them */
    const x0 = R.layout.r(0.1, 0.18) * W, w1 = R.layout.r(0.36, 0.44) * W, w2 = W - x0 - w1 - R.layout.r(0.06, 0.12) * W, o1 = artTop ? 0.1 : 0.08; const r1 = [x0, a1 + ah * o1, w1, ah * (0.88 - o1)], r2 = [x0 + w1, a1 + ah * (o1 + 0.12), w2, ah * (0.98 - o1 - 0.12)], r3 = [R.layout.chance(0.5) ? x0 - 44 : x0 + w1 + w2 - 150, a1 + ah * 0.72, 210, ah * 0.2];
    const tone = (c) => C.mix(c, C.L(c) > 0.5 ? p.dark : p.light, 0.3); let art = B(...r1, cols[0]) + A.clip(`M${n(r1[0])} ${n(r1[1])}h${n(r1[2])}v${n(r1[3])}h${n(-r1[2])}Z`, A.dots(r1, 10, 0.4, (x, yy) => yy * 0.75, tone(cols[0])));
    art += B(...r2, cols[1]) + A.clip(`M${n(r2[0])} ${n(r2[1])}h${n(r2[2])}v${n(r2[3])}h${n(-r2[2])}Z`, R.art.chance(0.5) ? A.lines(r2, 13, R.art.pick([0, 0.785, 1.571]), 3, tone(cols[1])) : A.dots(r2, 12, 0.785, (x, yy) => 0.16 + 0.5 * (1 - yy) * x, tone(cols[1]))); art += B(...r3, cols[2]);
    const kind = A.objectFor(d.topics, R.art), dk = C.mix(p.dark, '#0c0c0c', 0.45), pal = { base: '#f6f3ea', shade: dk, light: '#ffffff', accent: R.art.chance(0.6) ? '#cfcbc0' : p.light === bg ? '#e6e2d6' : p.light }; const sc = Math.min(ah / 455, 1.7), ox = x0 + (w1 + w2) * R.layout.r(0.46, 0.56), oy = a1 + ah * (artTop ? 0.54 : 0.5), id = SZ.id();
    /* white paper edge around the object, as if cut with scissors */
    art += `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="8" result="m"/><feFlood flood-color="#fffdf7"/><feComposite in2="m" operator="in" result="e"/><feMerge><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` + `<g filter="url(#${id})">${A.setObject(kind, pal, ox, oy, sc, R.art.r(-9, 9))}</g>`;
    g += art; if (d.kicker) { g += T(up(d.kicker), { font: mf, size: ms, track: 0.02, x: M, y: y + ms, fill: text, maxW: W - 2 * M }).svg; y += kh; }
    const t = SZ.rag(d.title, { font: tf, x: M, y: 0, width: W - 2 * M, maxH: 300, maxLines: 3, maxSize: 190, lead: tf === 'league' || tf === 'sofia' || tf === 'anton' ? 0.94 : 1, fill: head }); g += G(`translate(0 ${n(y - t.y1)})`, t.svg); y += th;
    if (b0) { g += pr(y + 28).svg; y += 28 + b0; } if (c0) g += chips(tags, y + 32).svg;
    return wrapSvg(bg, g);
  } };

  /* 6. Archway: bent lettering over a window onto a scene */
  styles.archway = { name: 'Archway', palettes: ['oxblood', 'pine', 'lagoon', 'midnight', 'mustard', 'clay', 'tomato', 'plum', 'forest'], make(d, R, p) {
    const L = lines(d), bg = p.isDark ? p.bg : R.colour.chance(0.5) ? p.dark : p.bg, pale = C.on(bg, [p.light, p.ink, p.dark], 4.5), acc = C.on(bg, [p.a, p.b, p.c, pale], 3), tf = R.type.pick(['anton', 'alfa', 'holtwood', 'bowlby', 'caprasimo', 'sofia', 'chango']), sf = R.type.pick(['league', 'barlow', 'sofia']), M = 62; let g = '', y = 74;
    const wide = (s, yy, col, sz) => { const g0 = SZ.outline(sf, up(s), 0), adv = (W - 2 * M - g0.w * sz / 100) / Math.max(1, s.length - 1) / sz; return T(up(s), { font: sf, size: sz, track: Math.max(0.02, Math.min(0.62, adv)), x: W / 2, y: yy, anchor: 'm', fill: col, maxW: W - 2 * M }); };
    if (d.kicker) { const k = wide(d.kicker, y + 34, acc, 44); g += k.svg; y = k.y2 + 24; }
    const rise = R.layout.r(70, 100), t = SZ.stack(up(d.title), { font: tf, x: M, y: 0, width: W - 2 * M, maxH: 300, maxLines: 3, gap: 18, track: 0.01, ratio: 2 }); const x0 = t.x1, ww = t.x2 - t.x1, k = (W - 2 * M) / ww, th = t.y2;
    /* top edge flat, bottom edge follows the arch */
    const bend = (x, yy) => { const X = M + (x - x0) * k, u = (X - W / 2) / (W / 2 - M); return [X, y + yy * (1 + (rise / th) * (u * u))]; };
    for (const it of t.items) g += P(SZ.d(SZ.map(SZ.dice(it.cmds, 9), bend)), pale);
    let yb = y + th; const curve = (yy) => (x) => { const u = (x - W / 2) / (W / 2 - M); return yy + rise * u * u; };
    if (L.support.length) { const s = wide(L.support.join(' + '), 0, acc, 40), f = curve(yb + 58); g += P(SZ.d(SZ.map(SZ.dice(s.cmds, 6), (x, yy) => [x, f(x) + yy])), acc); yb += 64; }
    /* window */
    const foot = [L.when, L.where, L.fine].filter((q) => q.length), fh = foot.length ? 34 + foot.reduce((s, q, i) => s + [58, 46, 34][i], 0) : 40, wy = yb + 22, wb = H - 44 - fh, f = curve(wy); let top = `M${M} ${n(f(M))}`; for (let i = 1; i <= 40; i++) { const x = M + ((W - 2 * M) * i) / 40; top += `L${n(x)} ${n(f(x))}`; } const win = top + `V${n(wb)}H${M}Z`; const sky = C.on(bg, R.colour.shuffle([p.b, p.a, p.light]), 1.7), rest = p.all.filter((c) => c !== sky && c !== bg).sort((a, b) => C.L(a) - C.L(b)), dark = bg === p.dark ? bg : p.dark, mid = rest.find((c) => C.contrast(c, sky) > 1.4 && C.contrast(c, dark) > 1.7 && c !== p.light) || C.mix(sky, dark, 0.42), sun = warm(rest).find((c) => c !== mid && C.contrast(c, sky) > 1.25 && C.contrast(c, dark) > 1.7) || p.light;
    g += A.clip(win, A.scene(R.art.pick(['desert', 'sea', 'village', 'desert']), R.art, M, wy - 4, W - 2 * M, wb - wy + 4, { sky, far: C.mix(mid, sun, 0.5), mid, dark, light: p.light === sky ? C.mix(sky, '#ffffff', 0.6) : p.light, sun, guest: C.mix(p.light, sun, 0.15) }, { sun: true, guest: d.topics.includes('cat') ? 'cat' : null }) + A.wear(R.art, sky, 260, [M, wy, W - 2 * M, wb - wy])) + S(win, pale, 6);
    let fy = wb + 20; foot.forEach((q, i) => { const sz = [54, 40, 29][i]; fy += SZ.capH(sf, sz) + (i ? 14 : 12); const s = row(q.map(up), { font: sf, size: sz, track: 0.03, x: W / 2, y: fy, anchor: 'm', maxW: W - 2 * M, fill: i === 0 ? pale : i === 1 ? C.on(bg, [acc], 4.5) : pale, mark: starMark(acc, 5, 0.4) }); g += s.svg; });
    return wrapSvg(bg, g + A.wear(R.art, bg, 700) + S(`M30 30H${W - 30}V${H - 30}H30Z`, acc, 4));
  } };

  /* 7. Folk: a field of cut-paper motifs around the words */
  styles.folk = { name: 'Folk', palettes: ['tomato', 'ultramarine', 'pine', 'mustard', 'brick', 'oxblood', 'lagoon', 'rosewood', 'linen', 'mint', 'sky'], make(d, R, p) {
    const L = lines(d), bg = p.bg, m = C.on(bg, [p.ink, p.light], 3.2), a0 = C.on(m, [p.a, p.c, p.b].filter((c) => c !== m), 1.8), acc = C.on(bg, [p.a, p.b, p.c].filter((c) => c !== m), 1.9), tf = R.type.pick(['caprasimo', 'chango', 'germania', 'bowlby', 'limelight', 'alfa']), sf = R.type.pick(['josefin', 'barlow', 'federo']); let g = '';
    const { lead, rest } = A.motifsFor(d.topics, R.art), bag = []; let li = 0, ri = 0; const next = (i) => (i % 4 === 1 ? lead[li++ % lead.length] : rest[ri++ % rest.length]);
    const M = 46, cols = R.layout.pick([5, 6]), cell = (W - 2 * M) / cols, scale = cell / 108;
    const t = SZ.rag(d.title, { font: tf, x: W / 2, y: 0, width: W - 2 * M - 30, maxH: 270, maxLines: 3, maxSize: 175, lead: 1, anchor: 'm', fill: m }), kt = d.kicker ? 50 : 0; let inner = '', yy = 0; if (kt) { inner += T(d.kicker, { font: sf, size: 38, x: W / 2, y: 30, anchor: 'm', maxW: 700, fill: C.on(bg, [acc, m], 3) }).svg; yy = 64; }
    inner += G(`translate(0 ${n(yy - t.y1)})`, t.svg); yy += t.y2 - t.y1 + 30; const put = (parts, sz, col) => { if (!parts.length) return; const s = row(parts, { font: sf, size: sz, x: W / 2, y: yy + SZ.capH(sf, sz), anchor: 'm', maxW: W - 2 * M - 40, fill: col, mark: starMark(acc) }); inner += s.svg; yy += SZ.capH(sf, sz) + sz * 0.62; };
    put(L.support, 41, m); put(L.when, 45, C.on(bg, [acc, m], 3)); put(L.where, 38, m); put(L.fine, 31, m); const blockH = yy;
    const rows = Math.max(3, Math.min(Math.floor((H - 2 * M - blockH - 70) / cell), 6)), a = Math.ceil(rows / 2), b = rows - a, slack = H - 2 * M - blockH - rows * cell, pad = slack / 2;
    const motif = (cx, cy, i) => { const name = next(i), alt = (i * 7 + R.art.i(0, 2)) % 5 === 0 ? acc : m, hi = alt === m ? a0 : C.on(alt, [m, bg], 1.8); return G(`translate(${n(cx)} ${n(cy)}) scale(${n(scale * 100) / 100})${name === 'bird' && R.art.chance(0.5) ? ' scale(-1 1)' : ''}`, A.motif[name](alt, hi, bg)); };
    const grid = (y0, rr, base) => { let o = ''; for (let r = 0; r < rr; r++) for (let c = 0; c < cols; c++) o += motif(M + (c + 0.5) * cell, y0 + (r + 0.5) * cell, base + r * cols + c); for (let r = 0; r <= rr; r++) for (let c = 1; c < cols; c++) { const x = M + c * cell, y = y0 + r * cell; if ((r === 0 && y0 < M + 5) || (r === rr && y0 > M + 5)) continue; o += (c + r) % 2 ? P(A.star(cell * 0.085, 4, 0.36), acc, `transform="translate(${n(x)} ${n(y)})"`) : O(x, y, cell * 0.03, m); } return o; };
    g += grid(M, a, 0) + G(`translate(0 ${n(M + a * cell + pad)})`, inner) + grid(H - M - b * cell, b, a * cols);
    return wrapSvg(bg, g + A.wear(R.art, bg, 380));
  } };

  /* 8. Overprint: large plain shapes in transparent inks, with a strict grid of type */
  styles.overprint = { name: 'Overprint', palettes: ['linen', 'cyanotype', 'bone', 'rosewood', 'mint', 'lemon', 'sky', 'lilac', 'brick'], make(d, R, p) {
    const L = lines(d), bg = C.L(p.bg) > 0.86 ? p.bg : C.mix(p.bg, '#fffdf6', 0.72), ink = C.on(bg, [p.dark], 7), tf = R.type.pick(['schibsted', 'bricolage', 'archivo', 'sofia', 'league']), sf = 'schibstedm', M = 58, tight = tf === 'league' || tf === 'sofia', inks = R.colour.shuffle([p.a, p.c, p.b, p.bg].filter((c) => C.contrast(c, bg) > 1.35 && c !== ink)); while (inks.length < 3) inks.push(C.shift(inks[0] || p.a, 0.12, 0, 70 * inks.length));
    const cs = 3, gx = (W - 2 * M) / Math.max(2, [L.when, L.where, L.fine].filter((q) => q.length).length), over = [d.kicker, ...L.support].filter(Boolean), info = (y) => { const cells = [L.when, L.where, L.fine].filter((q) => q.length); let o = '', y2 = y; const cz = cellSize(cells, sf, 28, gx - 24); cells.forEach((q, i) => { const x = M + i * gx; const s = SZ.para(q, { font: sf, size: cz, x, y: y + 24, width: gx - 24, lead: 1.32, fill: ink }); o += B(x, y, gx - 18, 4, ink) + s.svg; y2 = Math.max(y2, s.y2); }); return { svg: o, y2 }; };
    const mk = (y, fill) => SZ.rag(d.title, { font: tf, x: M, y, width: W - 2 * M, maxH: 330, maxLines: 4, maxSize: tight ? 230 : 160, lead: tight ? 0.88 : 0.96, track: tight ? 0 : -0.025, fill }); const t0 = mk(0), th = t0.y2 - t0.y1, i0 = info(0).y2, s0 = over.length ? SZ.para(over, { font: sf, size: 31, x: M, y: 0, width: W - 2 * M, lead: 1.3 }).y2 : 0, high = R.layout.chance(0.5);
    let g = ''; const ty = high ? M : H - M - i0 - 46 - th - (s0 ? s0 + 32 : 0), a1 = high ? M + th + 40 + (s0 ? s0 + 32 : 0) : M, a2 = high ? H - M - i0 - 44 : ty - 44, ah = a2 - a1, aw = W - 2 * M; let art = ''; const mode = R.art.i(0, 3), mul = 'style="mix-blend-mode:multiply"';
    if (mode === 0) { const N = R.art.i(5, 7); for (let i = 0; i < N; i++) { const r = ah * R.art.r(0.17, 0.36); art += `<circle cx="${n(M + r + R.art.f() * (aw - 2 * r))}" cy="${n(a1 + r + ((i + R.art.f() * 0.6) / N) * (ah - 2 * r))}" r="${n(r)}" fill="${inks[i % 3]}" ${mul}/>`; } }
    else if (mode === 1) { const c = Math.max(3, Math.round(aw / (ah / R.art.pick([2, 3])))), s = aw / c, rr = Math.round(ah / s), sy = ah / rr; for (let r = 0; r < rr; r++) for (let q = 0; q < c; q++) { const x = M + q * s, y = a1 + r * sy, u = R.art.i(0, 6), f = inks[(r * 2 + q + R.art.i(0, 1)) % 3], f2 = inks[(r + q * 2 + 1) % 3]; const arc = (X, Y, A1, B1, C1, D1) => P(`M${n(X)} ${n(Y)}L${n(A1)} ${n(B1)}A${n(s)} ${n(sy)} 0 0 1 ${n(C1)} ${n(D1)}Z`, f, mul);
        if (u === 0) art += arc(x, y + sy, x, y, x + s, y + sy); else if (u === 1) art += arc(x, y, x + s, y, x, y + sy); else if (u === 2) art += P(`M${n(x)} ${n(y + sy / 2)}A${n(s / 2)} ${n(sy / 2)} 0 0 1 ${n(x + s)} ${n(y + sy / 2)}Z`, f, mul) + P(`M${n(x)} ${n(y + sy)}A${n(s / 2)} ${n(sy / 2)} 0 0 1 ${n(x + s)} ${n(y + sy)}Z`, f2, mul); else if (u === 3) art += B(x, y, s, sy, f2) + `<ellipse cx="${n(x + s / 2)}" cy="${n(y + sy / 2)}" rx="${n(Math.min(s, sy) * 0.36)}" ry="${n(Math.min(s, sy) * 0.36)}" fill="${bg}"/>`; else if (u === 4) art += P(`M${n(x)} ${n(y)}L${n(x + s)} ${n(y + sy)}H${n(x)}Z`, f, mul); else if (u === 5) art += arc(x + s, y + sy, x, y + sy, x + s, y) + O(x + s * 0.74, y + sy * 0.74, s * 0.12, bg); else art += [0, 1, 2, 3].map((i) => B(x, y + (i * sy) / 4, s, sy / 8, f)).join(''); } }
    else if (mode === 2) { const N = R.art.i(9, 13), s = aw / N; for (let l = 0; l < 3; l++) { const ph = R.art.r(0, 6), fr = R.art.r(0.25, 0.6); for (let i = 0; i < N; i++) { const h = ah * (0.34 + 0.3 * Math.sin(i * fr + ph)) + s, yy = l === 0 ? a2 - h : l === 1 ? a1 : a1 + (ah - h) / 2; art += `<rect x="${n(M + i * s + s * 0.08)}" y="${n(yy)}" width="${n(s * 0.84)}" height="${n(h)}" rx="${n(s * 0.42)}" fill="${inks[l]}" ${mul}/>`; } } }
    else { const cx = M + aw * R.art.r(0.35, 0.65), cy = a1 + ah / 2; for (let l = 0; l < 3; l++) { const a = R.art.r(-0.5, 0.5) + l * 1.05, s = Math.min(ah * 0.46, aw * 0.3); let q = ''; for (let i = 0; i < 8; i++) { const r2 = s - (i * s) / 8, r1 = r2 - s / 16; q += `M${n(-r2)} 0A${n(r2)} ${n(r2)} 0 0 1 ${n(r2)} 0H${n(r1)}A${n(r1)} ${n(r1)} 0 0 0 ${n(-r1)} 0Z`; } art += G(`translate(${n(cx + (l - 1) * aw * 0.2)} ${n(cy + (l === 1 ? ah * 0.08 : ah * 0.16))}) rotate(${n(a * 57)})`, P(q, inks[l])).replace('<g ', `<g ${mul} `); } }
    g += A.clip(`M${M} ${n(a1)}h${aw}v${n(ah)}h${-aw}Z`, art); const t = mk(0, ink); g += G(`translate(0 ${n(ty - t.y1)})`, t.svg); if (s0) g += SZ.para(over, { font: sf, size: 31, x: M, y: ty + th + 32, width: W - 2 * M, lead: 1.3, fill: ink }).svg; g += info(H - M - i0).svg;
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
  styles.glow = { name: 'Glow', palettes: ['plum', 'ultramarine', 'lagoon', 'clay', 'tomato', 'lilac', 'midnight', 'pine', 'rosewood', 'sky'], make(d, R, p) {
    const L = lines(d), dark = p.isDark, tf = R.type.pick(['abril', 'gloock', 'bodoni', 'rozha', 'limelight', 'sofia']), sf = R.type.pick(['schibstedm', 'josefin']), M = 62;
    /* the headline zone is held to one tone so contrast never depends on luck */
    const base = p.bg, cols = [base, ...R.colour.shuffle([p.a, p.c, p.b]), base, C.shift(base, dark ? -0.06 : 0.04)], mesh = SZ.mesh(R.art, cols, 150, 200), high = R.layout.chance(0.5); const text = C.on(base, [p.ink, dark ? '#fffaf0' : '#14110d'], 7), id = SZ.id(), gid = SZ.id();
    const mk = (y) => SZ.rag(d.title, { font: tf, x: M, y, width: W - 2 * M, maxH: 400, maxLines: 4, maxSize: tf === 'sofia' ? 270 : 190, lead: tf === 'sofia' ? 0.86 : 0.94, track: tf === 'sofia' ? 0 : -0.012, fill: text }), t0 = mk(0), th = t0.y2 - t0.y1, over = [d.kicker].filter(Boolean); const foot = [L.when, L.where, L.fine].filter((q) => q.length), cw = (W - 2 * M) / Math.max(2, foot.length); const info = (y) => { let o = '', y2 = y; const cz = cellSize(foot, sf, 28, cw - 26); foot.forEach((q, i) => { const s = SZ.para(q, { font: sf, size: cz, x: M + i * cw, y, width: cw - 26, lead: 1.34, fill: text }); o += s.svg; y2 = Math.max(y2, s.y2); }); return { svg: o, y2 }; }, f0 = info(0).y2, fy = H - M - f0;
    const sup = (y) => SZ.para(L.support, { font: sf, size: 33, x: M, y, width: W - 2 * M, lead: 1.32, fill: text }), s0 = L.support.length ? sup(0).y2 + 30 : 0, ty = high ? M + (over.length ? 58 : 0) : fy - 70 - th - s0; let g = `<image href="${mesh.url}" x="-4" y="-4" width="${W + 8}" height="${H + 8}" preserveAspectRatio="none"/>`;
    const sh = R.art.i(0, 3), z1 = high ? ty + th + s0 + 52 : M + (over.length ? 66 : 0), z2 = high ? fy - 56 : ty - 52, zc = (z1 + z2) / 2, zr = Math.min(345, (z2 - z1) / 2), sc = R.colour.shuffle([p.a, p.b, p.c]), sx = Math.max(M + zr, Math.min(W - M - zr, W * R.layout.r(0.3, 0.7))); const lg = (i, c1, c2, rot) => `<linearGradient id="${i}" gradientTransform="rotate(${rot} .5 .5)"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
    const gi = SZ.id(); let shape = lg(gi, sc[0], sc[1], R.art.i(30, 150)); if (sh === 0) shape += O(sx, zc, zr, `url(#${gi})`); else if (sh === 1) for (let i = 0; i < 7; i++) shape += G(`translate(${n(sx)} ${n(zc)}) rotate(${n(i * 25.7)})`, `<ellipse rx="${n(zr * 0.34)}" ry="${n(zr)}" fill="url(#${gi})" opacity=".42"/>`); else if (sh === 2) { const k = R.art.i(6, 9), bw = (W - 2 * M) / k; for (let i = 0; i < k; i++) shape += `<rect x="${n(M + i * bw)}" y="${n(z1)}" width="${n(bw + 0.5)}" height="${n(z2 - z1)}" fill="url(#${gi})"/>`; } else for (let i = 5; i >= 0; i--) shape += O(sx, zc + zr * 0.05 * (5 - i), zr * (0.25 + i * 0.15), i % 2 ? `url(#${gi})` : C.mix(sc[2], sc[1], i / 6));
    const sid = SZ.id(), q1 = high ? 0 : ty - 90, q2 = high ? ty + th + s0 + 60 : H; const veil = `<linearGradient id="${sid}" x2="0" y2="1"><stop offset="0" stop-color="${base}" stop-opacity="${high ? 0.94 : 0}"/><stop offset="${high ? 0.72 : 0.24}" stop-color="${base}" stop-opacity=".92"/><stop offset="1" stop-color="${base}" stop-opacity="${high ? 0 : 0.95}"/></linearGradient><rect y="${n(q1)}" width="${W}" height="${n(q2 - q1)}" fill="url(#${sid})"/>`; const fid = SZ.id(), footVeil = high ? `<linearGradient id="${fid}" x2="0" y2="1"><stop offset="0" stop-color="${base}" stop-opacity="0"/><stop offset=".45" stop-color="${base}" stop-opacity=".9"/><stop offset="1" stop-color="${base}"/></linearGradient><rect y="${n(fy - 110)}" width="${W}" height="${n(H - fy + 110)}" fill="url(#${fid})"/>` : '';
    g += veil + footVeil + shape + `<pattern id="${gid}" width="300" height="300" patternUnits="userSpaceOnUse"><image href="${grainURL()}" width="300" height="300"/></pattern><rect width="${W}" height="${H}" fill="url(#${gid})" style="mix-blend-mode:soft-light" opacity=".62"/>`;
    if (over.length) g += T(d.kicker, { font: sf, size: 29, x: M, y: high ? M + 22 : M + 22, fill: high ? text : C.on(mesh.at(0.15, 0.06), [text, '#14110d', '#fffaf0'], 5), maxW: W - 2 * M }).svg; g += G(`translate(0 ${n(ty - t0.y1)})`, t0.svg); if (s0) g += sup(ty + th + 30).svg; g += info(fy).svg;
    return wrapSvg(base, `<g style="isolation:isolate">${g}</g>`);
  } };

  /* seed -> independent streams, so one part can later be locked while the rest changes */
  SZ.make = function (style, data, seed) { const st = styles[style], s = (k) => SZ.rng(seed + ':' + style + ':' + k), R = { type: s('type'), layout: s('layout'), art: s('art'), colour: s('colour') }; const name = R.colour.pick(st.palettes); return { svg: st.make(data, R, SZ.palette(name, R.colour)), palette: name, seed, style }; };
})();
