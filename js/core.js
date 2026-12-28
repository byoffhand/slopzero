/* Seeded randomness, colour maths and vector text. Everything a poster needs that isn't a design decision. */
(function () {
  const SZ = (window.SZ = window.SZ || {});
  SZ.W = 900;
  SZ.H = 1200;

  /* ---------- randomness: the same seed always gives the same poster ---------- */
  SZ.rng = function (seed) {
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) {
      h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    let a = h >>> 0;
    const f = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = 0; i < 4; i++) f();
    const R = {
      f,
      r: (lo, hi) => lo + f() * (hi - lo),
      i: (lo, hi) => Math.floor(lo + f() * (hi - lo + 1)),
      pick: (l) => l[Math.floor(f() * l.length)],
      chance: (p) => f() < p,
      shuffle: (l) => {
        l = l.slice();
        for (let i = l.length - 1; i > 0; i--) {
          const j = Math.floor(f() * (i + 1));
          [l[i], l[j]] = [l[j], l[i]];
        }
        return l;
      },
    };
    return R;
  };

  /* ---------- colour ---------- */
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const gam = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  const C = (SZ.colour = {});
  C.rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  C.hex = (r) =>
    '#' +
    r
      .map((v) =>
        Math.round(Math.min(1, Math.max(0, v)) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  C.lab = (h) => {
    const [r, g, b] = C.rgb(h).map(lin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
      m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
      s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  };
  C.unlab = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
      m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
      s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ].map(gam);
  };
  C.shift = (h, dL, dC, dH) => {
    const [L, a, b] = C.lab(h);
    const c = Math.hypot(a, b) * (1 + (dC || 0)),
      t = Math.atan2(b, a) + ((dH || 0) * Math.PI) / 180;
    return C.hex(C.unlab([Math.min(1, Math.max(0, L + (dL || 0))), c * Math.cos(t), c * Math.sin(t)]));
  };
  C.mix = (x, y, t) => {
    const p = C.lab(x),
      q = C.lab(y);
    return C.hex(C.unlab(p.map((v, i) => v + (q[i] - v) * t)));
  };
  C.lum = (h) => {
    const [r, g, b] = C.rgb(h).map(lin);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  C.contrast = (x, y) => {
    const a = C.lum(x),
      b = C.lum(y);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  C.L = (h) => C.lab(h)[0];
  C.chroma = (h) => Math.hypot(...C.lab(h).slice(1));
  /* first candidate that clears the contrast floor, otherwise the best of them */
  C.on = (bg, list, min) =>
    list.find((c) => C.contrast(bg, c) >= min) ||
    list.slice().sort((p, q) => C.contrast(bg, q) - C.contrast(bg, p))[0];

  /* ---------- vector text ---------- */
  SZ.fonts = {};
  const n = (v) => Math.round(v * 10) / 10;
  SZ.n = n;
  function bounds(cmds) {
    let x1 = 1e9,
      y1 = 1e9,
      x2 = -1e9,
      y2 = -1e9;
    const add = (x, y) => {
      if (x < x1) x1 = x;
      if (x > x2) x2 = x;
      if (y < y1) y1 = y;
      if (y > y2) y2 = y;
    };
    let px = 0,
      py = 0;
    for (const c of cmds) {
      if (c.type === 'Z') continue;
      if (c.type === 'C')
        for (let i = 1; i < 8; i++) {
          const t = i / 8,
            u = 1 - t;
          add(
            u * u * u * px + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x,
            u * u * u * py + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y,
          );
        }
      if (c.type === 'Q')
        for (let i = 1; i < 6; i++) {
          const t = i / 6,
            u = 1 - t;
          add(u * u * px + 2 * u * t * c.x1 + t * t * c.x, u * u * py + 2 * u * t * c.y1 + t * t * c.y);
        }
      add(c.x, c.y);
      px = c.x;
      py = c.y;
    }
    return { x1, y1, x2, y2, w: x2 - x1, h: y2 - y1 };
  }
  SZ.bounds = bounds;
  const cache = new Map();
  /* outlines at 100 units, cached; scaled on use */
  /* a letter the typeface lacks falls back to its plain form, or is dropped */
  const PLAIN = { ł: 'l', Ł: 'L', đ: 'd', Đ: 'D', '…': '...', '′': "'", '″': '"' };
  SZ.fit = (font, str) => {
    const ok = (c) => SZ.fonts[font].charToGlyphIndex(c) > 0;
    let o = '';
    for (const c of str.normalize('NFC')) {
      if (c === ' ' || ok(c)) o += c;
      else o += [...(PLAIN[c] || c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))].filter(ok).join('');
    }
    return o;
  };
  function outline(font, str, track) {
    const k = font + '|' + track + '|' + str;
    if (cache.has(k)) return cache.get(k);
    const f = SZ.fonts[font];
    const cmds = f.getPath(SZ.fit(font, str), 0, 0, 100, {
      kerning: true,
      letterSpacing: track || 0,
    }).commands;
    const o = cmds.some((c) => c.type !== 'Z')
      ? { cmds, ...bounds(cmds) }
      : { cmds: [], x1: 0, y1: -70, x2: 1, y2: 0, w: 1, h: 70 };
    cache.set(k, o);
    return o;
  }
  SZ.has = (font, str) => [...str].every((ch) => ch === ' ' || SZ.fonts[font].charToGlyphIndex(ch) > 0);
  SZ.outline = outline;
  /* which words each outline spells, so a click on the poster can find its field. Outlines keep their words when they are bent */
  SZ.spelled = [];
  const carry = (from, to) => {
    if (from.str) to.str = from.str;
    return to;
  };
  SZ.map = (cmds, fn) =>
    carry(
      cmds,
      cmds.map((c) => {
        const o = { type: c.type };
        if (c.x1 !== undefined) [o.x1, o.y1] = fn(c.x1, c.y1);
        if (c.x2 !== undefined) [o.x2, o.y2] = fn(c.x2, c.y2);
        if (c.x !== undefined) [o.x, o.y] = fn(c.x, c.y);
        return o;
      }),
    );
  const spell = (cmds) =>
    cmds
      .map((c) =>
        c.type === 'Z'
          ? 'Z'
          : c.type === 'C'
            ? `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`
            : c.type === 'Q'
              ? `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`
              : `${c.type}${n(c.x)} ${n(c.y)}`,
      )
      .join('');
  SZ.d = (cmds) => {
    const d = spell(cmds);
    if (cmds.str) SZ.spelled.push([d, cmds.str]);
    return d;
  };
  /* split long straight edges and curves so a warp bends them smoothly */
  SZ.dice = (cmds, step) => {
    const out = [];
    let px = 0,
      py = 0,
      sx = 0,
      sy = 0;
    const line = (x, y) => {
      const k = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / step));
      for (let i = 1; i <= k; i++)
        out.push({ type: 'L', x: px + ((x - px) * i) / k, y: py + ((y - py) * i) / k });
    };
    for (const c of cmds) {
      if (c.type === 'M') {
        out.push(c);
        sx = c.x;
        sy = c.y;
      } else if (c.type === 'L') line(c.x, c.y);
      else if (c.type === 'Z') {
        line(sx, sy);
        out.push(c);
        px = sx;
        py = sy;
        continue;
      } else {
        const k = 6;
        const x0 = px,
          y0 = py;
        for (let i = 1; i <= k; i++) {
          const t = i / k,
            u = 1 - t;
          if (c.type === 'C')
            out.push({
              type: 'L',
              x: u * u * u * x0 + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x,
              y: u * u * u * y0 + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y,
            });
          else
            out.push({
              type: 'L',
              x: u * u * x0 + 2 * u * t * c.x1 + t * t * c.x,
              y: u * u * y0 + 2 * u * t * c.y1 + t * t * c.y,
            });
        }
      }
      px = c.x;
      py = c.y;
    }
    return carry(cmds, out);
  };
  /* One line of text. y is the baseline unless top is set. Alignment uses the ink, not the side bearings. */
  SZ.text = function (str, o) {
    const g = outline(o.font, str, o.track || 0);
    let s = o.size / 100;
    if (o.maxW && g.w * s > o.maxW) s = o.maxW / g.w;
    if (o.width) s = o.width / g.w;
    const w = g.w * s,
      dx = (o.anchor === 'm' ? o.x - w / 2 : o.anchor === 'r' ? o.x - w : o.x) - g.x1 * s;
    const dy = o.top ? o.y - g.y1 * s : o.y;
    const cmds = SZ.map(g.cmds, (x, y) => [x * s + dx, y * s + dy]);
    cmds.str = str;
    const d = SZ.d(cmds);
    return {
      cmds,
      d,
      svg: `<path d="${d}" fill="${o.fill || '#000'}"/>`,
      size: s * 100,
      x1: g.x1 * s + dx,
      x2: g.x2 * s + dx,
      y1: g.y1 * s + dy,
      y2: g.y2 * s + dy,
      w,
      h: g.h * s,
    };
  };
  SZ.capH = (font, size) => (-outline(font, 'H', 0).y1 * size) / 100;

  const SMALL = /^(\+|&|and|the|a|an|of|for|to|in|on|at|with|is|by|or)$/i;
  function partitions(words, k) {
    if (k === 1) return [[words.join(' ')]];
    const out = [];
    for (let i = 1; i <= words.length - k + 1; i++)
      for (const r of partitions(words.slice(i), k - 1)) out.push([words.slice(0, i).join(' '), ...r]);
    return out;
  }
  /* long text: one evenly balanced set of breaks per line count, since trying them all would freeze the page */
  function breaks(words, k) {
    if (words.length <= 14) return partitions(words, k);
    const at = [0];
    for (const w of words) at.push(at[at.length - 1] + w.length + 1);
    let cost = at.map((v) => v),
      cuts = at.map(() => []);
    for (let j = 1; j < k; j++) {
      const c2 = at.map(() => Infinity),
        q2 = at.map(() => []);
      for (let e = j + 1; e < at.length; e++)
        for (let b = j; b < e; b++) {
          const c = Math.max(cost[b], at[e] - at[b]);
          if (c < c2[e]) {
            c2[e] = c;
            q2[e] = [...cuts[b], b];
          }
        }
      cost = c2;
      cuts = q2;
    }
    const cut = [0, ...cuts[words.length], words.length];
    return [cut.slice(1).map((e, i) => words.slice(cut[i], e).join(' '))];
  }
  const most = (str, o) => Math.min(9, Math.max(o.maxLines || 4, Math.ceil(str.length / 24)));
  const lonely = (l) => l.split(' ').every((w) => SMALL.test(w));
  const dangling = (l) => SMALL.test(l.split(' ').pop());

  /* Every line fills the width; picks the line breaks that use the space best. */
  SZ.stack = function (str, o) {
    const words = str.split(/\s+/),
      gap = o.gap === undefined ? 14 : o.gap;
    let best = null;
    for (let k = 1; k <= Math.min(words.length, most(str, o)); k++)
      for (const lines of breaks(words, k)) {
        const gs = lines.map((l) => outline(o.font, l, o.track || 0));
        const ss = gs.map((g) => o.width / g.w);
        const ratio = Math.max(...ss) / Math.min(...ss);
        let h = gs.reduce((t, g, i) => t + g.h * ss[i], 0) + gap * (k - 1),
          sc = 1;
        if (h > o.maxH) sc = (o.maxH - gap * (k - 1)) / (h - gap * (k - 1));
        if (sc <= 0) continue;
        let score =
          (Math.min(h, o.maxH) / o.maxH) * (sc < 1 ? Math.pow(sc, 1.6) : 1) -
          Math.max(0, ratio - (o.ratio || 2)) * 0.18;
        for (const l of lines) if (lonely(l)) score -= 0.7;
        lines.slice(0, -1).forEach((l) => {
          if (dangling(l)) score -= /[+&]$/.test(l) ? 0.9 : 0.35;
        });
        if (!best || score > best.score) best = { score, sc, lines, gs, ss: ss.map((s) => s * sc) };
      }
    let y = o.y;
    const items = best.lines.map((l, i) => {
      const t = SZ.text(l, {
        font: o.font,
        size: best.ss[i] * 100,
        track: o.track,
        x: o.x,
        y,
        top: true,
        anchor: o.anchor,
        fill: o.fill,
      });
      y = t.y2 + gap;
      return t;
    });
    return {
      items,
      fill: best.sc,
      svg: items.map((t) => t.svg).join(''),
      y1: o.y,
      y2: y - gap,
      x1: Math.min(...items.map((t) => t.x1)),
      x2: Math.max(...items.map((t) => t.x2)),
    };
  };
  /* smallest leading (in ems) that keeps descenders out of the ascenders below them */
  function clearance(a, b, anchor) {
    const off = (g) => (anchor === 'm' ? -(g.x1 + g.x2) / 2 : anchor === 'r' ? -g.x2 : -g.x1),
      bin = (g, pick) => {
        const m = new Map(),
          o = off(g);
        for (const c of SZ.dice(g.cmds, 5))
          if (c.x !== undefined) {
            const k = Math.round((c.x + o) / 6);
            m.set(k, m.has(k) ? pick(m.get(k), c.y) : c.y);
          }
        return m;
      };
    const lo = bin(a, Math.max),
      hi = bin(b, Math.min);
    let need = 0;
    for (const [k, y] of lo)
      for (const q of [k - 1, k, k + 1]) if (hi.has(q)) need = Math.max(need, y - hi.get(q));
    return (need + 6) / 100;
  }
  /* One size for all lines, ragged; picks the breaks that allow the largest type. */
  SZ.rag = function (str, o) {
    const words = str.split(/\s+/);
    let best = null;
    for (let k = 1; k <= Math.min(words.length, most(str, o)); k++)
      for (const lines of breaks(words, k)) {
        const gs = lines.map((l) => outline(o.font, l, o.track || 0));
        const lead = Math.max(o.lead || 1, ...gs.slice(1).map((g, i) => clearance(gs[i], g, o.anchor)));
        const wmax = Math.max(...gs.map((g) => g.w));
        let s = Math.min(o.width / wmax, (o.maxSize || 1e9) / 100);
        const top = -gs[0].y1,
          bot = gs[k - 1].y2,
          h = (top + bot + (k - 1) * lead * 100) * s;
        if (h > o.maxH) s *= o.maxH / h;
        let score = s * (1 - 0.02 * k);
        for (const l of lines) if (lonely(l)) score *= 0.7;
        lines.slice(0, -1).forEach((l) => {
          if (dangling(l))
            score *= /[+&]$/.test(l)
              ? 0.5
              : /\b(?:for|of|in|to|at|by|on|with) (?:the|a|an)$/i.test(l)
                ? 0.55
                : 0.8;
        });
        if (!best || score > best.score) best = { score, lines, s, top, lead };
      }
    const base = o.y + best.top * best.s;
    const items = best.lines.map((l, i) =>
      SZ.text(l, {
        font: o.font,
        size: best.s * 100,
        track: o.track,
        x: o.x,
        y: base + i * best.lead * best.s * 100,
        anchor: o.anchor,
        fill: o.fill,
      }),
    );
    return {
      items,
      size: best.s * 100,
      svg: items.map((t) => t.svg).join(''),
      y1: Math.min(...items.map((t) => t.y1)),
      y2: Math.max(...items.map((t) => t.y2)),
      x1: Math.min(...items.map((t) => t.x1)),
      x2: Math.max(...items.map((t) => t.x2)),
    };
  };
  /* Wrapped small text on a fixed size. */
  SZ.para = function (list, o) {
    const items = [];
    let y = o.y + SZ.capH(o.font, o.size);
    const lead = (o.lead || 1.3) * o.size;
    for (const raw of list) {
      let line = '';
      const full = (outline(o.font, raw, o.track || 0).w * o.size) / 100;
      /* a line that nearly fits is set slightly smaller rather than leaving one word behind */
      if (full > o.width && full < o.width * 1.3) {
        items.push(SZ.text(raw, { ...o, width: 0, top: false, y, maxW: o.width }));
        y += lead + (o.after || 0);
        continue;
      }
      const flush = () => {
        if (line) {
          items.push(SZ.text(line, { ...o, width: 0, top: false, y, maxW: o.width }));
          y += lead;
          line = '';
        }
      };
      for (const w of raw.split(/\s+/)) {
        const t = line ? line + ' ' + w : w;
        if (line && (outline(o.font, t, o.track || 0).w * o.size) / 100 > o.width) {
          flush();
          line = w;
        } else line = t;
      }
      flush();
      y += o.after || 0;
    }
    return {
      items,
      svg: items.map((t) => t.svg).join(''),
      y1: o.y,
      y2: items.length ? Math.max(...items.map((t) => t.y2)) : o.y,
      x2: items.length ? Math.max(...items.map((t) => t.x2)) : o.x,
    };
  };
  let uid = 0;
  SZ.id = () => 'z' + ++uid;
  SZ.load = async (map) => {
    await Promise.all(
      Object.entries(map).map(async ([k, src]) => {
        const buf = typeof src === 'string' ? await (await fetch(src)).arrayBuffer() : src;
        SZ.fonts[k] = opentype.parse(buf);
      }),
    );
  };
})();
