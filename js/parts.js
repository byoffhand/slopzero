/* The parts of a poster that can change on their own: typeface, colours, graphics and layout.
   FOLK-UKNF is a whole design. FOLK-UKNF-T03-C7KQ is the same one with another typeface and other colours. */
(function () {
  const SZ = window.SZ,
    PARTS = { colour: 'c', art: 'g', layout: 'l' },
    letters = 'abcdefghjklmnpqrstuvwxyz23456789';
  /* a code stores a typeface as its place in this list, so only ever add to the end */
  const FACES = [
    ['caprasimo', 'Caprasimo'],
    ['sofia', 'Sofia Sans'],
    ['germania', 'Germania'],
    ['rubik', 'Rubik'],
    ['alfa', 'Alfa Slab'],
    ['bowlby', 'Bowlby'],
    ['gabarito', 'Gabarito'],
    ['schibsted', 'Schibsted Grotesk'],
    ['league', 'League Gothic'],
    ['anton', 'Anton'],
    ['holtwood', 'Holtwood'],
    ['ultra', 'Ultra'],
    ['bricolage', 'Bricolage Grotesque'],
    ['archivo', 'Archivo'],
    ['bodoni', 'Bodoni Moda'],
    ['bigshoulders', 'Big Shoulders'],
    ['abril', 'Abril Fatface'],
    ['gloock', 'Gloock'],
    ['rozha', 'Rozha One'],
    ['dmserif', 'DM Serif'],
    ['righteous', 'Righteous'],
    ['federo', 'Federo'],
    ['josefin', 'Josefin Sans'],
    ['inter', 'Inter'],
  ];
  const place = (id) => FACES.findIndex((f) => f[0] === id);
  SZ.faceName = (id) => (FACES[place(id)] || [0, id])[1];

  const split = (code) => {
    const [base, ...rest] = code.toLowerCase().split('-'),
      o = { base, type: null, colour: null, art: null, layout: null, option: null };
    for (const r of rest)
      if (r[0] === 'x') o.option = r[1];
      else if (r[0] === 't') o.type = (FACES[+r.slice(1)] || [null])[0];
      else for (const k in PARTS) if (r[0] === PARTS[k]) o[k] = r.slice(1);
    return o;
  };
  const join = (o) =>
    [
      o.base,
      o.type ? 't' + String(place(o.type)).padStart(2, '0') : '',
      ...Object.keys(PARTS).map((k) => (o[k] ? PARTS[k] + o[k] : '')),
      o.option ? 'x' + o.option : '',
    ]
      .filter(Boolean)
      .join('-');

  /* the same poster with its style's one extra, such as Thread's message box, switched on or off */
  SZ.option = (code, on) => join({ ...split(code), option: on ? '1' : '0' }).toUpperCase();

  /* What a style draws from. Each part has its own seed, which is the code's base until that part is changed.
     A stream is `free` once its part has been changed, and may then use choices that no plain code reaches. */
  SZ.cast = function (code, style, face) {
    const o = split(code);
    o.type = o.type || face || null;
    const c = { base: o.base, wish: o.type, option: o.option, faces: [], face: '', notes: {}, trail: [] },
      seed = (part) => (o[part] && part !== 'type' ? o[part] : o.base);
    /* the first typeface a style picks is the headline's: that is the one people can choose */
    const choose = (l, got) => {
      const pair = Array.isArray(l[0]),
        heads = pair && new Set(l.map((v) => v[0])).size > 1,
        id = (v) => (!pair ? v : heads || l.length === 1 ? v[0] : v[1]);
      c.faces = [...new Set(l.map(id))];
      if (pair && !heads) c.lead = l[0][0];
      const v = (o.type && l.find((q) => id(q) === o.type)) || got;
      if (!Array.isArray(got) || pair) c.face = id(v);
      return v;
    };
    c.seed = seed;
    c.stream = (part, key) => {
      const R = SZ.rng(`${seed(part)}:${style}:${key || part}`);
      R.free = part !== 'type' && !!o[part];
      /* the yes or no choices behind a layout tell two layouts apart */
      if (part === 'layout') {
        const keep =
          (f) =>
          (...a) => {
            const v = f(...a);
            c.trail.push(v);
            return v;
          };
        return {
          ...R,
          pick: keep(R.pick),
          chance: keep(R.chance),
          i: keep(R.i),
          /* for choices too small to call another layout */
          minor: R,
        };
      }
      if (part !== 'type') return R;
      let first = true;
      return {
        ...R,
        pick: (l) => {
          const v = R.pick(l);
          if (!first || c.face) return v;
          first = false;
          return choose(l, v);
        },
        /* a list to try in turn: the style says which one it settled on */
        shuffle: (l) => {
          const v = R.shuffle(l);
          if (!first || c.face) return v;
          first = false;
          c.faces = l;
          return o.type && l.includes(o.type) ? [o.type] : v;
        },
        used: (f) => {
          if (!c.face) c.face = f;
        },
      };
    };
    /* some styles gained new layouts later. Each part comes from the layout its own seed belongs to, so changing one leaves the others alone */
    c.streams = (old, before) =>
      Object.fromEntries(
        ['type', 'layout', 'art', 'colour'].map((k) => [
          k,
          old(seed(k)) ? before[k] : c.stream(k, 'new-' + k),
        ]),
      );
    return (SZ.now = c);
  };

  /* what a poster's graphics would be called, without drawing the rest of it */
  let peeking = false;
  const peek = (style, data, code, size, mine) => {
    peeking = true;
    try {
      SZ.make(style, data, code.toLowerCase(), size, mine);
    } catch (e) {
      if (!('peeked' in e)) throw e;
      return e.peeked;
    } finally {
      peeking = false;
    }
  };

  /* A style says what a part turned out as: in words for the page, and with a key if the words alone don't tell two versions apart */
  SZ.note = (part, name, key) => {
    if (peeking && part === 'art') throw { peeked: name };
    SZ.now.notes[part] = { name, key: key === undefined ? name : String(key), sure: key !== undefined };
  };

  /* the colours a finished poster really uses: the ground, then the ones that stand furthest apart */
  const swatch = (svg) => {
    const C = SZ.colour,
      ground = (/<rect width="\d+" height="\d+" fill="(#[0-9a-f]{6})"/.exec(svg) || [])[1] || '#ffffff',
      count = new Map();
    for (const [h] of svg.matchAll(/#[0-9a-f]{6}/g)) count.set(h, (count.get(h) || 0) + 1);
    const lab = (h) => C.lab(h),
      far = (a, b) => {
        const p = lab(a),
          q = lab(b);
        return Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.6, (p[2] - q[2]) * 1.6);
      },
      out = [ground],
      all = [...count.keys()];
    while (out.length < 4) {
      let best = null,
        most = 0.12;
      for (const h of all) {
        const d = Math.min(...out.map((q) => far(h, q)));
        if (d > most) {
          most = d;
          best = h;
        }
      }
      if (!best) break;
      out.push(best);
    }
    return out;
  };

  /* everything the page needs to know about one poster */
  SZ.look = function (style, data, code, size, mine) {
    const r = SZ.make(style, data, code.toLowerCase(), size, mine),
      o = split(code);
    return {
      svg: r.svg,
      spelled: SZ.spelled,
      code,
      lead: r.cast.lead || '',
      face: r.cast.face,
      faces: r.cast.faces,
      colours: swatch(r.svg),
      art: r.cast.notes.art || { key: '', name: '' },
      layout: ((l) => ({ name: l.name, key: l.sure ? l.key : `${l.key}|${r.cast.trail.join()}` }))(
        r.cast.notes.layout || { key: '', name: '' },
      ),
      toggle: r.cast.toggle || null,
      changed: ['type', 'colour', 'art', 'layout'].filter((k) => o[k]),
    };
  };

  const near = (a, b) =>
    a.length === b.length &&
    a.every((h, i) => {
      const p = SZ.colour.lab(h),
        q = SZ.colour.lab(b[i]);
      return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.08;
    });
  const same = (part, a, b) => (part === 'colour' ? near(a.colours, b.colours) : a[part].key === b[part].key);

  /* Up to `most` other versions of one part, with the rest of the poster left alone. `chance` gives a different list each time; without it, the list is always the same. */
  SZ.others = function (part, style, data, code, size, mine, most, chance) {
    const o = split(code),
      now = SZ.look(style, data, code, size, mine),
      out = [];
    if (part === 'type') {
      const l = now.faces.filter((f) => f !== now.face);
      return (chance ? SZ.rng(String(Math.random())).shuffle(l) : l)
        .slice(0, most)
        .map((f) => SZ.look(style, data, join({ ...o, type: f }).toUpperCase(), size, mine));
    }
    const f = chance ? Math.random : SZ.rng(`${o.base}:${style}:choices-${part}`).f,
      base = o;
    for (let i = 0; i < most * 7 + 12 && out.length < most; i++) {
      const next = {
        ...base,
        [part]: Array.from({ length: 3 }, () => letters[Math.floor(f() * 32)]).join(''),
      };
      let v = SZ.look(style, data, join(next).toUpperCase(), size, mine);
      /* another layout may prefer another typeface, so the one in use is asked for by name */
      if (v.face !== now.face && v.faces.includes(now.face))
        v = SZ.look(style, data, join({ ...next, type: now.face }).toUpperCase(), size, mine);
      if (v.face !== now.face && i < most * 5) continue;
      if (part !== 'art' && v.art.name !== now.art.name && !out.some((q) => same(part, v, q)))
        /* the drawing follows the poster to its new layout or colours, wherever they can take it */
        for (let j = 0; j < 150; j++) {
          const w = join({
            ...split(v.code),
            art: Array.from({ length: 3 }, () => letters[Math.floor(f() * 32)]).join(''),
          }).toUpperCase();
          if (peek(style, data, w, size, mine) === now.art.name) {
            v = SZ.look(style, data, w, size, mine);
            break;
          }
        }
      if (!same(part, v, now) && !out.some((q) => same(part, v, q))) out.push(v);
    }
    return out;
  };
})();
