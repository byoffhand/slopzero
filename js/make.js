/* Turns sorted text, a style and a code into finished SVG. The styles themselves are in js/styles. */
(function () {
  const SZ = window.SZ;
  SZ.styles = {};
  /* Editions keep old codes working. FOLK-UKNF is drawn by the first edition of Folk, for good. If Folk ever has to change in a way
     that would alter posters people already have, the new version is a style of its own, SZ.styles.folk2, with codes like FOLK2-UKNF.
     Both keep drawing, and the page offers only the newest one. */
  SZ.family = (style) => style.replace(/\d+$/, '');
  const edition = (style) => +(/\d+$/.exec(style) || [1])[0];
  SZ.current = () => {
    const all = Object.keys(SZ.styles);
    return all.filter((s) => !all.some((t) => SZ.family(t) === SZ.family(s) && edition(t) > edition(s)));
  };
  SZ.faces = Object.fromEntries(
    'germania federo josefin anton league bigshoulders sofia archivo alfa bowlby holtwood ultra abril gloock rozha bodoni caprasimo bricolage schibsted schibstedm barlow dmserif gabarito gabaritom rubik inter interm righteous'
      .split(' ')
      .map((f) => [f, `fonts/${f}.woff`]),
  );

  /* the sheets: drawing units, then what they come out as. A poster is the shape every code was judged in. */
  SZ.sizes = {
    square: { name: 'Square', w: 1080, h: 1080, px: [1080, 1080] },
    post: { name: '4:5', note: 'Instagram post', w: 960, h: 1200, px: [1080, 1350] },
    story: { name: '9:16', note: 'Instagram story', w: 900, h: 1600, px: [1080, 1920] },
    letter: { name: '8.5 × 11', w: 927, h: 1200, inch: [8.5, 11], px: [2550, 3300] },
    tabloid: { name: '11 × 17', w: 900, h: 1391, inch: [11, 17], px: [2200, 3400] },
    poster: { name: '18 × 24', w: 900, h: 1200, inch: [18, 24], px: [2700, 3600] },
  };

  /* tells each style the size of the sheet before it draws. X is the width beyond a standard poster, Y the share of its height */
  const listeners = [];
  SZ.onSheet = (tell) => {
    listeners.push(tell);
    tell({ W: 900, H: 1200, X: 0, Y: 1 });
  };

  /* code -> independent streams, so one part can change while the rest stays (js/parts.js) */
  SZ.make = function (style, data, seed, size, mine) {
    /* a style that tries several typefaces for the best fit settles it on the poster, so other sizes keep the same one */
    const face =
      SZ.styles[style].fits && size && size !== 'poster'
        ? SZ.make(style, data, seed, 'poster', mine).cast.face
        : '';
    SZ.spelled = [];
    const z = SZ.sizes[size || 'poster'];
    SZ.W = z.w;
    SZ.H = z.h;
    for (const tell of listeners) tell({ W: z.w, H: z.h, X: z.w - 900, Y: z.h / 1200 });
    /* posts are read on a phone, so their small print is bigger and its colours stronger */
    SZ.near = z.inch ? 1 : 1.36;
    SZ.clear = z.inch ? 3 : 4.5;
    const tidy = (l) => (l || []).map((v) => v.trim()).filter(Boolean);
    data = {
      topics: [],
      ...data,
      title: data.title.trim(),
      kicker: (data.kicker || '').trim(),
      support: tidy(data.support),
      when: tidy(data.when),
      where: tidy(data.where),
      fine: tidy(data.fine),
    };
    const st = SZ.styles[style],
      family = SZ.family(style),
      cast = SZ.cast(seed, family, face),
      s = (k) => cast.stream('colour', k),
      R = {
        type: cast.stream('type'),
        layout: cast.stream('layout'),
        art: cast.stream('art'),
        colour: cast.stream('colour'),
      };
    const held = (SZ.tones.held = SZ.tones.kept.includes(`${family}-${cast.seed('colour')}`)),
      solemn = data.topics.includes('quiet'),
      quiet = solemn && !st.bright /* the sticker styles need their own bright sets */,
      /* a plain code stays with the sets a style was designed in; shuffling the colours opens up more */
      name = R.colour.pick(
        quiet && !held ? SZ.quiet : R.colour.free && st.more ? [...st.palettes, ...st.more] : st.palettes,
      );
    if (solemn) data.topics = ['garden'];
    const chosen = !!mine && !!mine.length;
    SZ.tones.now = chosen
      ? held
        ? mine
        : s('order').shuffle(mine)
      : quiet && !held
        ? s('order').shuffle(SZ.sets[name])
        : null;
    SZ.still = quiet;
    SZ.solemn = solemn;
    /* chosen colours take turns leading, so a dark one needs dark sets to choose from, even in a style that is usually pale */
    const pool =
        held || st.ground
          ? st.palettes
          : [...new Set([...st.palettes, ...SZ.palettes.filter((k) => SZ.sets[k].length === 5)])],
      own =
        chosen &&
        SZ.tones.pick(
          pool.map((k) => SZ.sets[k]),
          s('own'),
          st.ground,
        );
    return {
      svg: st.make(data, R, SZ.palette(name, R.colour, R.colour.free ? 1 : 0.4, own), cast),
      palette: name,
      seed,
      style,
      cast,
    };
  };
})();
