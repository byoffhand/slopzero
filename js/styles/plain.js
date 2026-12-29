/* Plain: nothing but type at a useful size, on a soft, grainy wash of colour. */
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
        hot =
          [p.a, p.c, p.b].find(
            (c) => C.contrast(p.bg, c) >= (C.L(p.bg) < 0.4 ? 4.6 : 3) && C.contrast(ink, c) >= 1.4,
          ) || ink,
        layout = R.layout.pick(['top', 'foot', 'top', 'top']),
        accent = R.art.pick(['when', 'title', 'none', 'when']),
        [head, text] = R.type.pick([
          ['inter', 'interm'],
          ['gloock', 'interm'],
          ['schibsted', 'schibstedm'],
          ['dmserif', 'schibstedm'],
        ]),
        bold = { interm: 'inter', schibstedm: 'schibsted' }[text] || text,
        tint = (k) => (accent === k ? hot : ink);
      SZ.note('layout', { top: 'Headline on top', foot: 'Headline at the foot' }[layout]);

      /* the wash: the ground's own colour drifting toward the others, held back until every part of it carries the words */
      R.art.f(); /* an unused pick, kept so that the picks after it stay the same */
      const ground = () => {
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
      SZ.note('art', { when: 'Date in colour', title: 'Headline in colour', none: 'One colour' }[accent]);
      const back = ground();

      /* a large headline at one end, the facts at the other. At the foot the headline stands alone, with all the small type
         together at the top, so the space between stays whole */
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
        const foot = layout === 'foot',
          more = [...(d.kicker ? [d.kicker] : []), ...(foot ? [] : L.support)];
        if (more.length) {
          const s = flow(more, { font: text, size: S, x: M, y: 0, width, fill: ink });
          extra = s.svg;
          y = s.h;
        }
        const f = facts(foot ? { ...L, fine: [...L.support, ...L.fine] } : L, {
          x: M,
          width,
          size: S,
          bold,
          font: text,
          fill: ink,
          hot: tint('when'),
          stack: true,
        });
        return { t, th: t.y2, extra, eh: y, f, S, gap: y ? S * 0.85 : 0 };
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
            : at(M, q.extra) + at(M + q.eh + q.gap, q.f.svg) + at(H - M - q.th, q.t.svg)),
      );
    },
  };
})();
