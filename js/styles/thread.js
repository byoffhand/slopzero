/* Thread: the news as a chat. One side has the facts, word for word, and the other side asks for them. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    A = SZ.art,
    n = SZ.n,
    { P, O, B, G } = A;
  const { lines, sheet, flow } = SZ.kit;
  let W, H;
  SZ.onSheet((s) => ({ W, H } = s));

  /* ground, ink, the asking side, the telling side, accent. Outside the shared list, so no other style lands on them */
  Object.assign(SZ.sets, {
    day: ['#ffffff', '#111214', '#0b6ff2', '#e7e7ea', '#e5386f'],
    night: ['#0c0c0e', '#ffffff', '#0b6ff2', '#2b2b30', '#ff5d8f'],
    clover: ['#ffffff', '#111214', '#17803a', '#e7e7ea', '#e5386f'],
    custard: ['#ffd84a', '#141414', '#0b5fd6', '#ffffff', '#e5386f'],
    tangerine: ['#ff7f50', '#141414', '#141414', '#ffffff', '#c22a4f'],
    wisteria: ['#cbbcf6', '#1a1330', '#5b36c4', '#ffffff', '#e0315f'],
    pool: ['#0b62e0', '#ffffff', '#ffffff', '#07357d', '#ffd23f'],
    peony: ['#ffc2d6', '#2a0d1a', '#c21f5f', '#ffffff', '#2c55e0'],
  });

  /* what the asking side says. The facts themselves are never reworded */
  const voices = [
    {
      name: 'Eager',
      open: 'any plans?',
      wow: 'wait WHAT',
      when: 'when??',
      where: 'where is it',
      cost: 'how much',
      more: 'what else',
      end: 'I’m in',
    },
    {
      name: 'Dry',
      open: 'tell me something is happening',
      wow: 'finally',
      when: 'when',
      where: 'where',
      cost: 'what’s the damage',
      more: 'what’s the catch',
      end: 'fine, I’ll leave the house',
    },
    {
      name: 'Impatient',
      open: 'I’m bored',
      wow: 'go on',
      when: 'ok when',
      where: 'where though',
      cost: 'price?',
      more: 'and?',
      end: 'already dressed',
    },
    {
      name: 'Forgetful',
      open: 'what was that thing again',
      wow: 'YES that',
      when: 'remind me when',
      where: 'and where',
      cost: 'how much was it',
      more: 'anything else',
      end: 'writing it on my hand',
    },
  ];
  /* for a notice with no date or place, and for a solemn message */
  const NOTICE = { open: 'what’s going on?', wow: 'oh', end: 'ok, telling everyone' },
    CALM = {
      name: 'Calm',
      open: '',
      wow: '',
      when: 'When is it?',
      where: 'Where?',
      cost: 'Anything else?',
      more: 'Anything else?',
      end: 'I’ll be there',
    },
    NAMES = ['The group chat', 'Do not mute', 'Plans, finally', 'People who reply'],
    COST = /[$£€]|\b(free|cover|donations?|admission|tickets?)\b/i;

  /* the conversation. `drop` says how soon a line goes when the sheet is short of room; facts have none */
  const talk = (L, d, v, event) => {
    const out = [],
      say = (me, role, text, drop) => {
        const l = [].concat(text).filter(Boolean);
        if (l.length) out.push({ me, role, text: l, drop });
      };
    say(true, 'chat', v.open, 2);
    say(false, 'fact', d.kicker);
    say(false, 'title', d.title);
    say(false, 'fact', L.support);
    if (event || L.fine.length) say(true, 'chat', v.wow, 1);
    if (L.when.length) say(true, 'chat', v.when, 4);
    say(false, 'fact', L.when);
    if (L.where.length) say(true, 'chat', v.where, 4);
    say(false, 'fact', L.where);
    if (L.fine.length && event) say(true, 'chat', L.fine.some((f) => COST.test(f)) ? v.cost : v.more, 3);
    say(false, 'fact', L.fine);
    say(true, 'chat', v.end, 5);
    return out;
  };

  /* a bubble, with a tail on the last one in a run */
  const bubble = (x, y, w, h, r, me, tail, fill) => {
    r = Math.min(r, h / 2, w / 2);
    const k = r * 0.55,
      f = (u) => n(me ? x + w - u : x + u),
      t = Math.min(r, h * 0.4) * 0.42;
    /* drawn from the tail's side, then mirrored by f */
    let d = `M${f(r)} ${n(y)}H${f(w - r)}C${f(w - r + k)} ${n(y)} ${f(w)} ${n(y + r - k)} ${f(w)} ${n(y + r)}V${n(y + h - r)}C${f(w)} ${n(y + h - r + k)} ${f(w - r + k)} ${n(y + h)} ${f(w - r)} ${n(y + h)}`;
    d += tail
      ? `H${f(t * 2)}C${f(t * 1.5)} ${n(y + h)} ${f(t * 1.05)} ${n(y + h - t * 0.12)} ${f(t * 0.72)} ${n(y + h - t * 0.34)}C${f(t * 0.3)} ${n(y + h + t * 0.05)} ${f(-t * 0.45)} ${n(y + h + t * 0.16)} ${f(-t * 0.95)} ${n(y + h + t * 0.06)}C${f(-t * 0.3)} ${n(y + h - t * 0.3)} ${f(0)} ${n(y + h - t * 0.95)} ${f(0)} ${n(y + h - t * 1.7)}`
      : `H${f(r)}C${f(r - k)} ${n(y + h)} ${f(0)} ${n(y + h - r + k)} ${f(0)} ${n(y + h - r)}`;
    return P(`${d}V${n(y + r)}C${f(0)} ${n(y + r - k)} ${f(r - k)} ${n(y)} ${f(r)} ${n(y)}Z`, fill);
  };
  const heart = (x, y, s, fill) =>
    P(
      'M0 .9C-.95 .25-1.05-.2-1.05-.42-1.05-.8-.78-1-.5-1-.26-1-.08-.86 0-.68 .08-.86 .26-1 .5-1 .78-1 1.05-.8 1.05-.42 1.05-.2 .95 .25 0 .9Z',
      fill,
      `transform="translate(${n(x)} ${n(y)}) scale(${n(s)})"`,
    );

  SZ.styles.thread = {
    name: 'Thread',
    /* a chat is the wrong voice for a vigil, so the page doesn't offer it for one */
    bright: true,
    palettes: ['day', 'night', 'custard', 'day', 'clover', 'tangerine', 'wisteria', 'pool', 'peony'],
    make(d, R, p) {
      const L = lines(d),
        own = !!SZ.tones.now,
        set = own ? [p.bg, p.ink, p.a, p.b, p.c] : SZ.sets[p.name],
        [bg, , , , accent] = set,
        /* both sides have to stand off the ground, and off each other */
        off = (c, from, by) => {
          for (let i = 0; i < 12 && from.some((q) => C.contrast(c, q) < by); i++)
            c = C.shift(c, C.L(bg) > 0.55 ? -0.045 : 0.05);
          return c;
        },
        them = own ? off(set[3], [bg], 1.15) : set[3],
        me = own ? off(set[2], [bg, them], 1.5) : set[2],
        ink = C.on(bg, [set[1], '#141414', '#ffffff'], 4.5),
        on = (c) => C.on(c, [set[1], '#ffffff', '#141414'], Math.max(4.5, SZ.clear)),
        soft = C.mix(ink, bg, 0.36),
        faces = R.type.pick([
          ['inter', 'interm'],
          ['inter', 'interm'],
          ['schibsted', 'schibstedm'],
          ['gabarito', 'gabaritom'],
        ]),
        [bold, plain] = faces;
      const layout = R.layout.pick(['screen', 'bubbles', 'picture', 'screen']),
        shut =
          /^(until|closed)\b/i.test(L.when[0] || '') || /\b(closed|cancell?ed|postponed)\b/i.test(d.title),
        event = !shut && !!(L.when.length || L.where.length),
        said = R.art.pick(voices),
        voice = SZ.solemn
          ? CALM
          : event
            ? said
            : { ...said, ...NOTICE, ...(/^until/i.test(L.when[0] || '') ? { when: 'until when' } : {}) },
        loved = R.art.chance(0.6) && !SZ.solemn,
        kind = R.art.pick(['ripple', 'swell', 'sway', 'simmer', 'gather', 'pluck']),
        turn = R.art.r(-20, 20),
        group = R.art.pick(NAMES),
        screen = layout === 'screen';
      SZ.note(
        'layout',
        { screen: 'The whole screen', bubbles: 'Only the bubbles', picture: 'With a picture' }[layout],
      );
      SZ.note('art', voice.name || said.name, [voice.name || said.name, loved, kind].join());
      const M = W * 0.05,
        u = W / 900,
        top = screen ? 176 * u : M * 1.05,
        foot = screen ? 122 * u : M * 1.1,
        room = H - top - foot;
      const draw = (f, x, y, r) =>
        G(
          `translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${n((r / 200) * 1000) / 1000})`,
          SZ.forms[f]({
            base: accent,
            shade: C.shift(me, C.L(me) > 0.7 ? -0.2 : 0),
            light: C.mix(accent, '#ffffff', 0.5),
            accent: C.on(accent, [set[0], set[1]], 1.5),
          }),
        );

      let list = talk(L, d, voice, event),
        pictured = layout === 'picture';
      const measure = (s) => {
        let y = 0;
        const items = [];
        list.forEach((b, i) => {
          const last = list[i - 1],
            next = list[i + 1],
            big = b.role === 'title',
            z = s * (big ? 2.5 : b.role === 'fact' ? 1.14 : 1),
            px = z * (big ? 0.5 : 0.72),
            py = z * (big ? 0.42 : 0.46),
            wide = (W - 2 * M) * (big ? 0.93 : 0.8) - 2 * px;
          if (last) y += last.me === b.me ? s * 0.16 : s * 0.5;
          /* room for the heart on its corner */
          if (big && loved && !pictured) y += s * 0.62;
          if (big && pictured) {
            const w = Math.min((W - 2 * M) * 0.86, s * 12.5),
              h = w * 0.62;
            items.push({ pic: true, x: M, y, w, h });
            y += h + s * 0.16;
          }
          const t = big
            ? SZ.rag(b.text[0], {
                font: bold,
                x: 0,
                y: 0,
                width: wide,
                maxSize: z,
                maxH: s * 6.4,
                lead: 1.02,
                maxLines: 6,
              })
            : flow(b.text, {
                font: b.role === 'fact' ? bold : plain,
                size: z,
                x: 0,
                y: 0,
                width: wide,
                lead: 1.26,
              });
          const w = Math.max(...t.items.map((q) => q.x2)) + 2 * px,
            /* measured from capitals to baseline, so letters with tails don't push the words off centre */
            size = big ? t.size : z,
            base = (q) => q.y1 - (SZ.outline(bold, q.cmds.str, 0).y1 * size) / 100,
            cap = SZ.capH(bold, size),
            inner = big
              ? cap + base(t.items[t.items.length - 1]) - base(t.items[0])
              : SZ.capH(plain, z) + (t.items.length - 1) * z * 1.26,
            h = inner + 2 * py + size * 0.12;
          items.push({
            b,
            t,
            w: Math.max(w, h * 1.05),
            h,
            y,
            px,
            py: py + size * 0.06 - (big ? base(t.items[0]) - cap : 0),
            z,
            tail: !next || next.me !== b.me,
            quiet: b.role === 'chat',
          });
          y += h;
        });
        return { items, h: y };
      };
      /* the largest size that fits; when that is too small to read, the chatter goes first */
      const best = () => {
        let lo = 8 * u,
          hi = Math.min(W * 0.062, H * 0.052);
        if (measure(hi).h <= room) return hi;
        for (let i = 0; i < 9; i++) {
          const m = (lo + hi) / 2;
          if (measure(m).h <= room) lo = m;
          else hi = m;
        }
        return lo;
      };
      let s = best();
      const least = W * 0.0365;
      if (s < least && pictured) {
        pictured = false;
        s = best();
      }
      while (s < least && list.some((b) => b.drop)) {
        const go = Math.min(...list.filter((b) => b.drop).map((b) => b.drop));
        list = list.filter((b) => b.drop !== go);
        s = best();
      }
      const { items, h } = measure(s),
        turns = items.filter(
          (q, i) => i && !q.pic && !items[i - 1].pic && items[i - 1].b.me !== q.b.me,
        ).length,
        slack = room - h,
        air = turns ? Math.min(slack / turns, s * 0.75) : 0;
      let g = '',
        extra = Math.max(0, (slack - air * turns) * (screen ? 0 : 0.5));
      items.forEach((q, i) => {
        const was = items[i - 1];
        if (was && !q.pic && !was.pic && was.b.me !== q.b.me) extra += air;
        const y = top + q.y + extra;
        if (q.pic) {
          const id = SZ.id(),
            r = s * 0.95;
          g += `<clipPath id="${id}"><path d="M${n(q.x + r)} ${n(y)}h${n(q.w - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(r)}v${n(q.h - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(r)}h${n(2 * r - q.w)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(-r)}v${n(2 * r - q.h)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-r)}z"/></clipPath><g clip-path="url(#${id})">${B(q.x, y, q.w, q.h, them)}${draw(kind, q.x + q.w / 2, y + q.h / 2, q.w * 0.5)}</g>`;
          return;
        }
        const { me: mine, role } = q.b,
          x = mine ? W - M - q.w : M,
          fill = mine ? me : them,
          col = on(fill),
          left = q.w > q.h * 1.06 ? x + q.px : x + (q.w - (q.w - 2 * q.px)) / 2;
        g += bubble(x, y, q.w, q.h, s * 1.02, mine, q.tail, fill);
        const seen = SZ.spelled.length,
          lines = q.t.items.map((t) => P(SZ.d(SZ.map(t.cmds, (a, b) => [a + left, b + y + q.py])), col));
        /* only the facts lead back to a field */
        if (role === 'chat') SZ.spelled.length = seen;
        g += lines.join('');
        if (role === 'title' && loved) {
          const r = s * 0.78,
            cx = Math.min(x + q.w - r * 0.1, W - M * 0.5 - r),
            cy = y + r * 0.02;
          const tag = me;
          g +=
            O(cx, cy, r * 1.16, bg) +
            O(cx - r * 0.72, cy + r * 0.98, r * 0.3, tag) +
            O(cx, cy, r, tag) +
            heart(cx, cy + r * 0.06, r * 0.5, C.on(tag, ['#ff8fb1', '#e5386f', '#ffffff'], 2));
        }
      });
      if (screen) {
        const bar = C.mix(bg, ink, 0.045),
          rule = C.mix(bg, ink, 0.16),
          r = 38 * u,
          id = SZ.id(),
          name = SZ.text(group, { font: plain, size: 30 * u, x: W / 2, y: 138 * u, anchor: 'm', fill: ink });
        SZ.spelled.pop();
        g +=
          B(0, 0, W, 152 * u, bar) +
          B(0, 152 * u, W, 2 * u, rule) +
          `<clipPath id="${id}"><path d="${A.cd(W / 2, 62 * u, r)}"/></clipPath><g clip-path="url(#${id})">${B(W / 2 - r, 62 * u - r, r * 2, r * 2, them)}${draw(kind, W / 2, 62 * u, r * 1.02)}</g>` +
          name.svg +
          P(
            `M${n(M + 19 * u)} ${n(56 * u)}l${n(-19 * u)} ${n(20 * u)}l${n(19 * u)} ${n(20 * u)}`,
            'none',
            `stroke="${C.on(bar, [me, ink], 3)}" stroke-width="${n(6 * u)}" stroke-linecap="round" stroke-linejoin="round"`,
          );
        const y = H - 88 * u,
          bh = 58 * u,
          x2 = W - M;
        const hint = SZ.text('Message', {
          font: plain,
          size: 30 * u,
          x: M + 26 * u,
          y: y + 40 * u,
          fill: soft,
        });
        SZ.spelled.pop();
        g +=
          `<rect x="${n(M)}" y="${n(y)}" width="${n(x2 - M)}" height="${n(bh)}" rx="${n(bh / 2)}" fill="none" stroke="${rule}" stroke-width="${n(2.5 * u)}"/>` +
          hint.svg +
          O(x2 - bh / 2, y + bh / 2, bh * 0.38, me) +
          P(
            `M${n(x2 - bh / 2)} ${n(y + bh * 0.68)}v${n(-bh * 0.36)}m${n(-bh * 0.15)} ${n(bh * 0.15)}l${n(bh * 0.15)} ${n(-bh * 0.15)}l${n(bh * 0.15)} ${n(bh * 0.15)}`,
            'none',
            `stroke="${on(me)}" stroke-width="${n(4.5 * u)}" stroke-linecap="round" stroke-linejoin="round"`,
          );
      }
      return sheet(bg, g);
    },
  };
})();
