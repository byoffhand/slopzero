/* Plain: nothing but type at a useful size, on a flat colour or a soft, grainy wash of it. */
(function () {
  const SZ = window.SZ,
    C = SZ.colour,
    n = SZ.n,
    { G } = SZ.art;
  const { lines, sheet, facts, flow } = SZ.kit;
  let W, H;
  SZ.onSheet((s) => ({ W, H } = s));

  SZ.styles.plain = {
    name: 'Plain',
    palettes: SZ.flat,
    make(d, R, p) {
      const L = lines(d),
        M = W * 0.06,
        near = SZ.near > 1 ? 1.1 : 1,
        width = W - 2 * M,
        ink = C.on(p.bg, [p.ink, p.light, p.dark], 4.5),
        /* one colour besides the ink, or none if the ground won't carry it */
        hot = [p.a, p.c, p.b].find((c) => C.contrast(p.bg, c) >= 3 && C.contrast(ink, c) >= 1.4) || ink,
        layout = R.layout.pick(['level', 'level', 'top', 'foot']),
        shy = R.layout.chance(0.5),
        accent = R.art.pick(['when', 'title', 'none', 'when']),
        [head, text] = R.type.pick(
          layout === 'level'
            ? [
                ['inter', 'interm'],
                ['schibsted', 'schibstedm'],
                ['abril', 'abril'],
                ['gloock', 'gloock'],
              ]
            : [
                ['inter', 'interm'],
                ['gloock', 'interm'],
                ['schibsted', 'schibstedm'],
                ['dmserif', 'schibstedm'],
              ],
        ),
        bold = { interm: 'inter', schibstedm: 'schibsted' }[text] || text,
        tint = (k) => (accent === k ? hot : ink);
      SZ.note(
        'layout',
        { level: 'All one size', top: 'Headline on top', foot: 'Headline at the foot' }[layout],
        layout + shy,
      );

      /* the wash: the ground's own colour drifting toward the others, held back until every part of it carries the words */
      const drift = R.art.pick(['wash', 'wash', 'flat']),
        ground = () => {
          if (drift === 'flat') return '';
          const others = [p.a, p.b, p.c].filter((c) => c !== ink),
            to = R.colour.shuffle(others.length > 1 ? others : [...others, p.bg]),
            words = hot === ink || accent === 'none' ? [ink] : [ink, hot];
          const safe = (c, t) =>
            words.every((w) => C.contrast(C.mix(p.bg, c, t), w) >= (w === ink ? 5.2 : 3.2));
          const pull = (c) => {
            let k = 0.9;
            while (k > 0.06 && !safe(c, k)) k -= 0.05;
            return C.mix(p.bg, c, k);
          };
          const cols = [p.bg, pull(to[0]), p.bg, pull(to[1]), pull(to[0])],
            m = SZ.mesh(R.art, cols, 120, 160);
          return `<g style="isolation:isolate"><g data-flat="1"><image href="${m.url}" x="-4" y="-4" width="${W + 8}" height="${H + 8}" preserveAspectRatio="none"/>${SZ.grain(0.5)}</g></g>`;
        };
      SZ.note(
        'art',
        { when: 'Date in colour', title: 'Headline in colour', none: 'One colour' }[accent] +
          (drift === 'flat' ? ', flat' : ', soft wash'),
      );
      const back = ground();

      if (layout === 'level') {
        /* every line the same size: title and company up top, date and place at the foot */
        const set = (S) => {
          let y = 0,
            up = '',
            low = '';
          const add = (l, fill, right) => {
            if (!l.length) return '';
            if (y) y += S * 0.4;
            const o = { font: head, size: S, x: 0, y, width, lead: 1.08, fill },
              t = flow(l, o);
            y += t.h;
            /* a line that answers the one above it moves to the right */
            return G(`translate(${n(M + (right ? width - t.w : 0))} 0)`, t.svg);
          };
          up += add([...(d.kicker ? [d.kicker] : []), d.title], tint('title'));
          if (L.support.length) {
            y += S * 0.24;
            up += add(L.support, ink, shy);
          }
          const h1 = y;
          y = 0;
          low += add(L.when, tint('when')) + add(L.where, ink);
          if (L.fine.length) {
            const s = Math.max(S * 0.5, Math.min(S, (W / 900) * 40 * near)),
              t = flow(L.fine, { font: text, size: s, x: M, y: y ? y + S * 0.62 : 0, width, fill: ink });
            low += t.svg;
            y = (y ? y + S * 0.62 : 0) + t.h;
          }
          return { up, low, h1, h2: y };
        };
        let S = W * 0.128,
          q = set(S);
        while (q.h1 + q.h2 + S * 0.75 > H - 2 * M && S > W * 0.03) q = set((S *= 0.965));
        return sheet(
          p.bg,
          back + G(`translate(0 ${n(M)})`, q.up) + G(`translate(0 ${n(H - M - q.h2)})`, q.low),
        );
      }

      /* a large headline at one end, the facts at the other */
      const set = (k) => {
        const S = (W / 900) * 54 * near * (k > 0.6 ? 0.8 + (k - 0.6) * 0.5 : k + 0.2),
          t = SZ.rag(d.title, {
            font: head,
            x: M,
            y: 0,
            width,
            maxH: H * 0.5 * k,
            maxSize: W * 0.34 * k,
            maxLines: 5,
            lead: 0.98,
            fill: tint('title'),
          });
        let extra = '',
          y = 0;
        const more = [...(d.kicker ? [d.kicker] : []), ...L.support];
        if (more.length) {
          const s = flow(more, { font: text, size: S, x: M, y: 0, width, fill: ink });
          extra = s.svg;
          y = s.h;
        }
        const f = facts(L, { x: M, width, size: S, bold, font: text, fill: ink, hot: tint('when') });
        return { t, th: t.y2, extra, eh: y, f, S, gap: y ? S * 0.8 : 0 };
      };
      let k = 1,
        q = set(1);
      while (q.th + q.gap + q.eh + q.f.h + q.S * 1.4 > H - 2 * M && k > 0.14) q = set((k -= 0.035));
      const at = (y, g) => G(`translate(0 ${n(y)})`, g);
      return sheet(
        p.bg,
        back +
          (layout === 'top'
            ? at(M, q.t.svg) + at(M + q.th + q.gap, q.extra) + at(H - M - q.f.h, q.f.svg)
            : at(M, q.f.svg) + at(H - M - q.th - q.gap - q.eh, q.extra) + at(H - M - q.th, q.t.svg)),
      );
    },
  };
})();
