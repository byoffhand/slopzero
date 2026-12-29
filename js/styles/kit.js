/* Small pieces that several styles share. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    T = SZ.text,
    n = SZ.n,
    { P, O } = A;
  let W, H;
  SZ.onSheet((s) => ({ W, H } = s));

  const up = (s) => s.toUpperCase();
  const lines = (d) => ({
    when: d.when || [],
    where: d.where || [],
    fine: d.fine || [],
    support: d.support || [],
  });
  /* words joined by a drawn ornament instead of a typed bullet */
  function row(parts, o) {
    parts = parts.filter(Boolean);
    const gap = o.gap || o.size * 0.95;
    let size = o.size;
    /* text that would shrink too far breaks onto more lines instead */
    if (o.wrap) {
      const w = (l) =>
        l.reduce((t, p) => t + (SZ.outline(o.font, p, o.track || 0).w * o.size * 0.86) / 100, 0) +
        (l.length - 1) * gap * 0.86;
      if (w(parts) > o.maxW * 1.12) {
        const bits = parts.flatMap((p) => {
            if (w([p]) <= o.maxW * 1.12) return [[p]];
            const q = [];
            let l = '';
            for (const v of p.split(' ')) {
              if (l && w([l + ' ' + v]) > o.maxW) {
                q.push(l);
                l = v;
              } else l = l ? l + ' ' + v : v;
            }
            return [...q, l].map((v) => [v, 1]);
          }),
          rows = [];
        for (const [p, alone] of bits) {
          const l = rows[rows.length - 1];
          if (l && !alone && !l.alone && w([...l, p]) <= o.maxW) l.push(p);
          else {
            const r = [p];
            r.alone = alone;
            rows.push(r);
          }
        }
        let y = o.y,
          svg = '',
          y2 = y;
        for (const l of rows) {
          const r = row(l, { ...o, wrap: false, size: o.size * 0.86, gap: gap * 0.86, y });
          svg += r.svg;
          y2 = r.y2;
          y += o.size * 1.06;
        }
        return { svg, size: o.size * 0.86, y2, extra: (rows.length - 1) * o.size * 1.06 };
      }
    }
    const meas = (s) =>
      parts.reduce((t, p) => t + (SZ.outline(o.font, p, o.track || 0).w * s) / 100, 0) +
      (parts.length - 1) * gap * (s / o.size);
    if (meas(size) > o.maxW) size *= o.maxW / meas(size);
    let x = o.anchor === 'm' ? o.x - meas(size) / 2 : o.anchor === 'r' ? o.x - meas(size) : o.x,
      svg = '',
      y2 = o.y;
    const g = gap * (size / o.size),
      ch = SZ.capH(o.font, size);
    parts.forEach((p, i) => {
      const t = T(p, { ...o, anchor: 'l', size, x, y: o.y, maxW: 0 });
      svg += t.svg;
      x = t.x2;
      y2 = Math.max(y2, t.y2);
      if (i < parts.length - 1) {
        svg += o.mark
          ? o.mark(x + g / 2, o.y - ch / 2, ch)
          : O(x + g / 2, o.y - ch / 2, ch * 0.13, o.sep || o.fill);
        x += g;
      }
    });
    return { svg, size, y2 };
  }
  const starMark = (col, k, inner) => (x, y, h) =>
    P(A.star(h * 0.36, k || 4, inner || 0.36), col, `transform="translate(${n(x)} ${n(y)})"`);
  const sheet = (bg, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;
  const longest = (s) => Math.max(...s.split(/\s+/).map((w) => w.length));

  /* one shared text size for a row of columns, so no column shrinks on its own */
  const cellSize = (cells, font, size, width) =>
    Math.max(
      size * 0.78,
      Math.min(
        size,
        ...cells
          .flat()
          .map((s) => (width / SZ.outline(font, s, 0).w) * 100)
          .filter((v) => v > size * 0.78),
      ),
    );
  const warm = (l) => l.slice().sort((x, y) => C.lab(y)[2] - C.lab(x)[2]);

  /* no holiday scenes behind a solemn message */
  const views = (l) =>
    SZ.still ? l.filter((k) => !['tropics', 'city', 'camp', 'desert', 'harbour'].includes(k)) : l;

  const best = (faces, R, make) => {
    const l = R.shuffle(faces).map((f) => [f, make(f)]);
    const won = l.find((q) => q[1].fill > 0.97) || l.sort((a, b) => b[1].fill - a[1].fill)[0];
    R.used(won[0]);
    return won;
  };
  /* `more` holds the drawings a layout only takes on when asked, so that any drawing can follow a poster from layout to layout */
  const drawing = (R, list, more) => {
    const x = R.art.f() * list.length,
      spare = (x % 1) / 0.12,
      k = more && R.art.free && spare < 1 ? more[Math.floor(spare * more.length)] : list[Math.floor(x)];
    SZ.note('art', A.artName(k));
    return k;
  };
  /* a small turn of hue, so two posters in one set are never quite the same */
  const tint = (set, R) => {
    if (SZ.tones.now) return set;
    const t = R.r(-5, 5),
      go = (v) =>
        Array.isArray(v)
          ? v.map(go)
          : typeof v === 'object'
            ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, go(q)]))
            : C.lum(v) > 0.93 || C.chroma(v) < 0.02
              ? v
              : C.shift(v, 0, 0, t);
    return go(set);
  };

  /* a style with more than one kind of drawing gives each its own colour sets. `more` only turns up once the colours are shuffled */
  const hue = (R, names, more, ground) => {
    if (SZ.still && !SZ.tones.held) return null;
    const free = R.colour.free ? [...names, ...(more || [])] : names,
      name = R.colour.pick(free);
    if (SZ.tones.now)
      return SZ.palette(
        name,
        R.colour,
        0,
        SZ.tones.pick(
          [...new Set([...names, ...(more || [])])].map((k) => SZ.sets[k]),
          R.colour,
          ground,
        ),
      );
    return SZ.palette(name, R.colour, R.colour.free ? 1 : 0.4);
  };
  /* the same choice for sets written out by a style itself */
  const setOf = (R, list, more) =>
    SZ.tones.now
      ? SZ.tones.pick([...list, ...(more || [])], R.colour)
      : tint(R.colour.pick(R.colour.free ? [...list, ...(more || [])] : list), R.colour);

  /* the newer layouts draw from random streams of their own */
  const fresh = (cast) => {
    const q = (part, k) => cast.stream(part, 'new-' + (k || part));
    return {
      pick: q('layout', 'pick'),
      type: q('type'),
      layout: q('layout'),
      art: q('art'),
      colour: q('colour'),
    };
  };

  /* Lines that wrap at one size, never shrinking, with the breaks evened out so no word is left alone */
  const flow = (list, o) => {
    const lead = (o.lead || 1.2) * o.size,
      long = (t) => (SZ.outline(o.font, t, 0).w * o.size) / 100,
      wrap = (words, w) => {
        const out = [''];
        for (const v of words) {
          const l = out[out.length - 1],
            t = l ? `${l} ${v}` : v;
          if (l && long(t) > w) out.push(v);
          else out[out.length - 1] = t;
        }
        return out;
      },
      rows = list.flatMap((t) => {
        const words = t.split(/\s+/);
        let l = wrap(words, o.width);
        for (let w = o.width; l.length > 1 && w > o.width * 0.45; w -= o.width * 0.04) {
          const q = wrap(words, w);
          if (q.length > l.length) break;
          l = q;
        }
        return l;
      }),
      cap = SZ.capH(o.font, o.size),
      items = rows.map((t, i) =>
        SZ.text(t, {
          font: o.font,
          size: o.size,
          x: o.x,
          y: o.y + cap + i * lead,
          anchor: o.anchor,
          maxW: o.width,
          fill: o.fill,
        }),
      );
    return {
      items,
      svg: items.map((t) => t.svg).join(''),
      /* capitals to the last baseline */
      h: items.length ? cap + (items.length - 1) * lead : 0,
      w: Math.max(0, ...items.map((t) => t.w)),
    };
  };
  /* Date, place and the rest, for styles where usefulness comes first: side by side only when both fit at full size. */
  const facts = (L, o) => {
    const { x, width, size, bold, font } = o,
      small = size * 0.86;
    let y = 0,
      svg = '';
    const row = (cells, f, s) => {
      cells = cells.filter((c) => c.l.length);
      if (!cells.length) return;
      if (y) y += size * 0.72;
      const set = (c, x, y, w) => flow(c.l, { font: f, size: s, x, y, width: w, fill: c.fill }),
        w = cells.map((c) => Math.max(...c.l.map((v) => (SZ.outline(f, v, 0).w * s) / 100))),
        second = Math.max(width / 2, w[0] + s * 1.1);
      if (cells.length > 1 && !o.stack && second + w[1] <= width) {
        const t = cells.map((c, i) => set(c, x + (i ? second : 0), y, width));
        svg += t.map((q) => q.svg).join('');
        y += Math.max(...t.map((q) => q.h));
      } else
        cells.forEach((c, i) => {
          if (i) y += s * 0.5;
          const t = set(c, x, y, width);
          svg += t.svg;
          y += t.h;
        });
    };
    row(
      [
        { l: L.when, fill: o.hot || o.fill },
        { l: L.where, fill: o.fill },
      ],
      bold,
      size,
    );
    const cut = L.fine.length > 2 ? Math.ceil(L.fine.length / 2) : 1;
    row(
      [
        { l: L.fine.slice(0, cut), fill: o.fill },
        { l: L.fine.slice(cut), fill: o.fill },
      ],
      font,
      small,
    );
    return { svg, h: y };
  };

  /* Date at one side and place at the other, then the small print across the foot. With only one of the two, it sits where the headline does. */
  const ends = (L, o) => {
    const { x, width, size, font, fill } = o,
      small = size * 0.84,
      both = L.when.length && L.where.length,
      mid = o.anchor === 'm' ? { x: x + width / 2, anchor: 'm' } : { x, anchor: 'l' },
      left = { x, anchor: 'l' },
      right = { x: x + width, anchor: 'r' },
      wide = (l, s) => Math.max(0, ...l.map((v) => (SZ.outline(font, v, 0).w * s) / 100));
    let y = 0,
      svg = '';
    const set = (l, s, q) => flow(l, { font, size: s, y, width, fill, ...q }),
      add = (...t) => {
        svg += t.map((q) => q.svg).join('');
        y += Math.max(...t.map((q) => q.h));
      };
    if (both) {
      /* the split that leaves the shortest columns; an even one wins a draw */
      const inner = width - size * 0.9,
        /* a street number or a short word alone on a line counts against a split */
        cost = (t) =>
          Math.max(t[0].h, t[1].h) +
          (t[0].h + t[1].h) * 0.01 +
          t.flatMap((q) => q.items).filter((q) => q.cmds.str.length < 4).length * size * 1.3,
        /* a date broken over two lines reads badly, so when a slightly smaller size keeps every line whole, use it */
        whole = inner / (wide(L.when, size) + wide(L.where, size) + 2);
      if (whole >= 0.8) {
        const s = size * Math.min(1, whole);
        add(
          set(L.when, s, { ...left, width: wide(L.when, s) + 1 }),
          set(L.where, s, { ...right, width: wide(L.where, s) + 1 }),
        );
      } else {
        const split = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65]
          .map((k) => [
            set(L.when, size, { ...left, width: inner * k }),
            set(L.where, size, { ...right, width: inner * (1 - k) }),
          ])
          .sort((p, q) => cost(p) - cost(q));
        add(...split[0]);
      }
    } else if (L.when.length || L.where.length) add(set([...L.when, ...L.where], size, mid));
    if (L.fine.length) {
      if (y) y += size * 0.66;
      if (both && L.fine.length === 2 && wide([L.fine[0]], small) + wide([L.fine[1]], small) + small <= width)
        add(set([L.fine[0]], small, left), set([L.fine[1]], small, right));
      else add(set(L.fine, small, both ? left : mid));
    }
    return { svg, h: y };
  };

  /* date and place side by side at reading size, everything else on full-width lines beneath */
  const details = (d, o) => {
    const near = SZ.near > 1 ? 1.12 : 1,
      tops = [d.when || [], d.where || []].filter((q) => q.length),
      rest = (o.more || []).concat(d.fine || []);
    /* a two-word notice has no details, so it gets no rule either */
    if (!tops.length && !rest.length) return { svg: '', y2: o.y || 0 };
    const draw = (z) => {
      let g = '',
        y = o.y || 0;
      const gap = o.w * 0.045;
      if (o.rule) {
        g += A.B(o.x, y, o.w, o.rule, o.fill);
        y += o.rule + z * 0.42;
      }
      if (tops.length) {
        const wd = tops.map((q) => Math.max(...q.map((s) => (SZ.outline(o.bold, s, 0).w * z) / 100))),
          /* date and place share one size: a long place takes both down a little, never just itself */
          fits = tops.length < 2 ? 1 : (o.w - gap - 8) / (wd[0] + wd[1]),
          t = fits < 1 && fits >= 0.87 ? fits : 1,
          most = fits >= 0.87 ? o.w - gap - wd[1] * t : o.w * 0.6;
        let cw = tops.length < 2 ? [o.w] : [Math.min(most, Math.max(o.w * 0.4, wd[0] * t + 8))];
        if (tops.length > 1) cw.push(o.w - cw[0] - gap);
        let y2 = y;
        tops.forEach((q, i) => {
          const s = SZ.para(q, {
            font: o.bold,
            size: z * t,
            x: o.x + (i ? cw[0] + gap : 0),
            y,
            width: cw[i],
            lead: 1.14,
            fill: o.fill,
          });
          g += s.svg;
          y2 = Math.max(y2, s.y2);
        });
        y = y2;
      }
      if (rest.length) {
        const f = z * 0.82,
          wds = (s) => (SZ.outline(o.font, s, 0).w * f) / 100,
          l = [];
        for (const q of rest) {
          const a = l[l.length - 1];
          if (a && wds(a + '   ·   ' + q) < o.w) l[l.length - 1] = a + '   ·   ' + q;
          else l.push(q);
        }
        if (tops.length) y += z * 0.34;
        const s = SZ.para(l, { font: o.font, size: f, x: o.x, y, width: o.w, lead: 1.24, fill: o.fill });
        g += s.svg;
        y = s.y2;
      }
      return { svg: g, y2: y };
    };
    let z = (o.size || 39) * near * Math.max(1, W / 960),
      s = draw(z);
    while (s.y2 - (o.y || 0) > (o.most || H * 0.24) && z > 30) s = draw(--z);
    return s;
  };
  SZ.kit = {
    details,
    flow,
    ends,
    facts,
    up,
    lines,
    row,
    starMark,
    sheet,
    longest,
    cellSize,
    warm,
    views,
    best,
    drawing,
    tint,
    fresh,
    hue,
    setOf,
  };
})();
